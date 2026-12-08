# SDK Java

O SDK Java é a forma de o produto consultar a License: ativar, verificar Modules, Features e parâmetros, sincronizar e abrir sessões de suporte remoto.

- Funciona a partir do **Java 8**, com um artefato para cada faixa de versão (veja [Instalação](#instalacao)).
- Não depende de Spring nem de Reactor.
- As consultas são locais e síncronas. Só `activate`, `sync` e o login de suporte usam a rede, e todos devolvem `CompletableFuture`.
- O SDK não agenda nada sozinho: quem chama o `sync()` é o produto.

## Instalação {#instalacao}

Escolha o artefato pela versão da JVM do produto. A API é a mesma nos dois; declare apenas um deles.

| JVM do produto | Artefato |
| --- | --- |
| 17 ou superior | `hecaton-java` |
| 8 a 16 | `hecaton-java8` |

Adicione o repositório e a dependência ao `pom.xml` do produto. Não é preciso `settings.xml` nem token.

```xml
<repositories>
  <repository>
    <id>hecaton</id>
    <url>https://soociall.github.io/hecaton/maven/</url>
  </repository>
</repositories>

<dependency>
  <groupId>com.soociall.hecaton</groupId>
  <artifactId>hecaton-java</artifactId>
  <version>1.1.0</version>
</dependency>
```

### Java 8 a 16

Use o mesmo `<repository>`, trocando o artefato:

```xml
<dependency>
  <groupId>com.soociall.hecaton</groupId>
  <artifactId>hecaton-java8</artifactId>
  <version>1.1.0</version>
</dependency>
```

O BouncyCastle (`org.bouncycastle:bcprov-jdk18on`) vem junto, como dependência transitiva. Os exemplos desta página que usam `Path.of(...)` (Java 11+) viram `Paths.get(...)` no Java 8.

Se o produto já tiver outro BouncyCastle com Ed25519 no classpath (por exemplo, `bcprov-jdk15on` 1.70), exclua o `bcprov-jdk18on`. Os dois juntos duplicam classes e podem causar `NoSuchMethodError`, ou fazer um BouncyCastle antigo, sem Ed25519, ser carregado primeiro:

```xml
<dependency>
  <groupId>com.soociall.hecaton</groupId>
  <artifactId>hecaton-java8</artifactId>
  <version>1.1.0</version>
  <exclusions>
    <exclusion>
      <groupId>org.bouncycastle</groupId>
      <artifactId>bcprov-jdk18on</artifactId>
    </exclusion>
  </exclusions>
</dependency>
```

### Atualizando da 1.0.x

- `HecatonLicenseData` deixou de ser um `record` e virou uma classe imutável. Afeta quem usa record patterns ou `Class.isRecord()`.
- Os nomes das propriedades JSON de `HecatonLicenseData` agora são fixos, em `camelCase`: a estratégia de nomes de um `ObjectMapper` próprio (por exemplo, `snake_case`) não vale mais. Um store que gravou o JSON assim falha na leitura com `UnrecognizedPropertyException` ou, com `FAIL_ON_UNKNOWN_PROPERTIES` desligado, lê os campos como `null`. Converta os dados gravados para `camelCase`.
- O transporte HTTP agora usa o `HttpURLConnection` (veja [Comunicação com o Hecaton](#comunicacao)).

## Uso mínimo

```java
Hecaton hecaton = Hecaton.builder()
    .runtimeUrl("https://api.hecaton.soociall.com.br")
    .productId(PRODUCT_ID)
    .productPublicKey(PRODUCT_PUBLIC_KEY)
    .build();

if (hecaton.license().isOperational()) {
    ModuleAccess access = hecaton.access();

    access.hasModule("financeiro", features -> {
        features.hasFeature("relatorios", parameters -> {
            boolean advanced = parameters.getBoolean("advanced");
        });
    });
}
```

`runtimeUrl`, `productId` e `productPublicKey` são obrigatórios. O `productId` e a `productPublicKey` vêm da tela do Product no Hecaton. O `build()` é local: não faz chamada de rede. Se ainda não houver License válida no store, o estado fica `NOT_ACTIVATED`, sem exceção.

O `Builder` aceita ainda dois itens opcionais:

- `licenseStore(...)`: onde a License fica guardada (veja a próxima seção);
- `clock(Clock)`: relógio usado só para avaliar o estado local. É útil em testes; as chamadas ao Hecaton sempre usam o relógio real.

## License Store

O store guarda a License ativada entre execuções do produto. Ele precisa ser **persistente**: se o arquivo sumir a cada reinício, o produto volta a `NOT_ACTIVATED`.

| Store | Quando usar |
| --- | --- |
| `PropertiesLicenseStore` | Padrão. Lê e grava um arquivo (`./license.properties`, ou o caminho informado). |
| `EnvironmentLicenseStore` | Somente leitura, a partir de variáveis de ambiente. Para deployments imutáveis, provisionados por fora. |
| Implementação própria de `HecatonLicenseStore` | Quando a License deve ficar em outro lugar, como um banco de dados. |

```java
final HecatonLicenseStore store =
    new PropertiesLicenseStore(Path.of("/opt/produto/license.properties"));

final Hecaton hecaton = Hecaton.builder()
    .runtimeUrl("https://api.hecaton.soociall.com.br")
    .productId(PRODUCT_ID)
    .productPublicKey(PRODUCT_PUBLIC_KEY)
    .licenseStore(store)
    .build();
```

Trate o arquivo do `PropertiesLicenseStore` como dado do produto: mantenha-o em disco persistente, fora do controle de versão e com acesso restrito ao usuário que executa o produto.

O `EnvironmentLicenseStore` não suporta ativação nem renovação: essas operações falham com `HecatonStoreException`. Prefira o `PropertiesLicenseStore` quando o produto precisar ativar e renovar sozinho.

## Estado da License

`hecaton.license()` devolve a `HecatonLicense`, com o estado local:

| Método | Significado |
| --- | --- |
| `status()` | `NOT_ACTIVATED`, `VALID`, `EXPIRED` ou `REVOKED`. |
| `isValid()`, `isExpired()`, `isRevoked()` | Atalhos para o estado. |
| `isInGracePeriod()` | A License passou de `expiresAt`, mas está dentro da carência. |
| `isOperational()` | O produto pode funcionar: License válida ou em carência. |
| `expiresAt()`, `graceUntil()` | As datas da License. |

Para decidir se o produto funciona, use `isOperational()`. Veja [Validade e carência](/validade-e-carencia) para entender a linha do tempo e [Sincronização e revogação](/sincronizacao-e-revogacao) para o `sync()`.

## Ativação e sincronização

```java
// Ativação online: grava no store só se der certo
hecaton.license().activate(contractId, activationSecret);

// Busca a License seguinte ou a revogação
hecaton.license().sync();
```

Para o passo a passo da ativação online e da manual (`activationRequest` e `installToken`), veja [Licença e ativação](/licenca-e-ativacao).

O `sync()` devolve `UNCHANGED`, `RENEWED` ou `REVOKED`. Mudanças em Modules e Features de um Contract chegam ao produto com a próxima License, entregue pelo `sync()` depois de `expiresAt`.

Chamadas concorrentes ao `sync()` enquanto uma está em andamento compartilham o mesmo resultado, sem requisições duplicadas.

## Comunicação com o Hecaton {#comunicacao}

O SDK usa o `HttpURLConnection` da JDK:

- A JDK pode reenviar um `POST` se a conexão cair sem resposta. Na ativação, se o servidor já tiver gravado a primeira chamada, o reenvio retorna `CONTRACT_ALREADY_ACTIVATED` (HTTP 409) e o produto não recebe a License.
- No Java 8, use uma atualização recente da JVM.
- O HTTPS usa o `SSLSocketFactory` e o `HostnameVerifier` padrão da JVM. Se o produto substituir esses padrões (`HttpsURLConnection.setDefault...`), a mudança também vale para o SDK.

## ModuleAccess

`hecaton.access()` devolve um `ModuleAccess`, a interface que o código funcional do produto deve usar para perguntar o que está liberado:

```java
boolean hasModule(String moduleKey);
boolean hasModule(String moduleKey, Consumer<LicenseFeatures> action);
```

Com uma sessão de suporte válida, o `access()` devolve a sessão (uma visão filtrada da License). Sem ela, devolve a `HecatonLicense`. Assim o código do produto é o mesmo nos dois casos.

`hecaton.license().hasModule(...)` também existe e consulta só a License. Ele devolve `false` quando a License não está operacional.

## Module, Feature e parâmetros

A navegação segue o [Catálogo](/catalogo): Module, depois Feature, depois parâmetros. Cada callback só roda quando o item está liberado.

```java
final ModuleAccess access = hecaton.access();

access.hasModule("financeiro", features -> {
    features.hasFeature("relatorios", parameters -> {
        final boolean enabled = parameters.getBoolean("enabled");
        final LicenseNumber maxUsers = parameters.getNumber("maxUsers");
        final String level = parameters.getOption("level");
    });
});
```

As variantes sem callback servem para só perguntar se algo está liberado:

```java
if (access.hasModule("financeiro")) {
    // o Module está liberado
}
```

Os identificadores são as `key` cadastradas no catálogo, não UUIDs. Como uma `key` publicada não muda, vale guardá-las em enums ou constantes:

```java
public enum Module {
    FINANCEIRO("financeiro"),
    ESTOQUE("estoque");

    private final String key;

    Module(final String key) {
        this.key = key;
    }

    public String key() {
        return key;
    }
}
```

Pedir um parâmetro que não existe, ou com o tipo errado, é erro de programação e lança uma exceção Java padrão.

## NUMBER e UNLIMITED

Um parâmetro NUMBER pode ter um valor ou ser ilimitado. Trate os dois casos:

```java
final LicenseNumber maxUsers = parameters.getNumber("maxUsers");

if (maxUsers.isUnlimited()) {
    // sem limite
} else {
    final long limit = maxUsers.value();
}
```

## Suporte remoto

O suporte remoto permite que um analista use o produto do cliente com acesso limitado aos Modules que o perfil dele autoriza.

```java
hecaton.support().login(username, password)
    .thenAccept(session -> {
        // a partir daqui, hecaton.access() devolve a sessão
    });
```

- Os Modules da sessão são os da License que também estão autorizados para o analista. Features e parâmetros continuam vindo da License.
- `session.hasSupportModule()` indica se o acesso de suporte técnico está liberado.
- `hecaton.support().session()` devolve a sessão atual, ou `null` se não houver, e `session.isValid()` e `session.expiresAt()` informam se ela ainda vale.
- A sessão fica só em memória. Ao reiniciar o produto, é preciso fazer login de novo.
- `hecaton.support().logout()` encerra a sessão. É local e síncrono.

## Exceções

Todas estendem `HecatonException`, que é não verificada (`RuntimeException`):

```text
HecatonException
├── HecatonConnectionException
├── HecatonLicenseException
├── HecatonSupportException
└── HecatonStoreException
```

| Exceção | Quando ocorre |
| --- | --- |
| `HecatonConnectionException` | Falha de rede ou de transporte, ou resposta inesperada do servidor. |
| `HecatonLicenseException` | Resposta recusada pelo Hecaton com um código (ativação rejeitada, login de suporte recusado, token inválido ou de outro Product). Use o código para distinguir o motivo. |
| `HecatonSupportException` | Suporte remoto sem ativação, ou token de suporte inválido ou que não corresponde a esta instalação. |
| `HecatonStoreException` | Falha ao ler ou gravar o License Store. |

Não conte com uma exceção específica para indisponibilidade do Hecaton: trate `HecatonConnectionException` e `HecatonLicenseException` como "tentar de novo mais tarde", a menos que o código da exceção indique outro motivo.

Nas operações assíncronas, a exceção pode chegar embrulhada em `CompletionException`. Desembrulhe antes de testar o tipo:

```java
import com.soociall.hecaton.LicenseSyncResult;
import com.soociall.hecaton.exception.HecatonConnectionException;
import com.soociall.hecaton.exception.HecatonLicenseException;
import java.util.concurrent.CompletionException;

hecaton.license().sync()
    .thenAccept(result -> {
        if (result == LicenseSyncResult.REVOKED) {
            // avisar o usuário e bloquear o uso
        }
    })
    .exceptionally(error -> {
        final Throwable cause =
            error instanceof CompletionException ? error.getCause() : error;

        if (cause instanceof HecatonConnectionException
                || cause instanceof HecatonLicenseException) {
            // tentar de novo mais tarde; o produto segue com a License atual
        } else {
            // inclui HecatonStoreException: falha de configuração, não adianta repetir
            throw new CompletionException(cause);
        }
        return null;
    });
```

Uma falha de rede no `sync()` não invalida a License: o produto continua com a que já tem e tenta de novo depois. Veja [Sincronização e revogação](/sincronizacao-e-revogacao).

## Thread-safety

Os objetos públicos do SDK são thread-safe. Crie **uma única instância** de `Hecaton` e compartilhe no produto (por exemplo, como singleton). As leituras são locais, e as atualizações da License e da sessão de suporte são atômicas.
