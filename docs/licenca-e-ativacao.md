# Licença e ativação

Ativar é o passo que liga uma instalação do produto a um Contract e entrega a primeira License. Existem dois caminhos: online e manual (offline). O SDK cuida da ativação nos dois caminhos, e o produto só chama os métodos descritos aqui.

Os exemplos usam o SDK Java. `hecaton` é a instância criada com `Hecaton.builder()`, como mostra a página [SDK Java](/sdk-java).

## Ativação online

Use quando o produto consegue falar com o Hecaton no momento da ativação.

1. No Hecaton, o administrador localiza o Contract e obtém o identificador do Contract e o segredo de ativação.
2. O usuário informa os dois valores no produto.
3. O produto chama `activate`.
4. O SDK pede a License ao Hecaton, confere e grava no License Store.

```java
import java.util.concurrent.CompletionException;

hecaton.license()
    .activate(contractId, activationSecret)
    .thenRun(() -> System.out.println("Produto ativado"))
    .exceptionally(erro -> {
        final Throwable causa =
            erro instanceof CompletionException ? erro.getCause() : erro;
        // HecatonLicenseException: ativação recusada, com um código
        // HecatonConnectionException: falha de rede ou resposta inesperada
        System.err.println("Falha na ativação: " + causa.getMessage());
        return null;
    });
```

A ativação só grava algo no License Store em caso de sucesso. Se falhar, o produto continua sem License e pode tentar de novo.

Depois de ativado, confira o estado:

```java
if (hecaton.license().isOperational()) {
    // liberar o uso
}
```

## Ativação manual (offline)

Use quando o produto não tem acesso ao Hecaton na hora da ativação, por exemplo em uma rede isolada. São três passos, com a ponte entre produto e Hecaton feita por uma pessoa.

```mermaid
sequenceDiagram
  participant P as Produto
  participant A as Administrador
  participant H as Hecaton
  P->>A: solicitação de ativação (texto)
  A->>H: cola a solicitação no Contract
  H->>A: token da License
  A->>P: instala o token
```

**1. O produto gera a solicitação.** O resultado é um texto que começa com `HECATON-ACTIVATION-V1:`, pronto para copiar e enviar ao administrador:

```java
final String solicitacao = hecaton.license().activationRequest(contractId);
System.out.println(solicitacao);
```

Chamadas repetidas com o mesmo `contractId`, enquanto nenhum token foi instalado, devolvem a mesma solicitação, inclusive depois de reiniciar o produto.

**2. O administrador libera no Hecaton.** Ele abre o Contract, escolhe a ativação manual, cola a solicitação e copia o token gerado.

**3. O produto instala o token.** O SDK confere o token e passa a refletir o estado recebido:

```java
hecaton.license().installToken(token);
```

O `installToken` deve ser chamado na mesma instalação (mesmo License Store) que gerou a solicitação com `activationRequest` (ou que já ativou online com sucesso antes); sem essa chamada prévia, o SDK lança `HecatonLicenseException`. Um token inválido, ou de outro produto, também é rejeitado com `HecatonLicenseException`.

Se depois o produto passar a ter conexão, é possível ativar online com `activate`, no mesmo Contract.

## Quando usar cada uma

| Situação | Ativação |
| --- | --- |
| O produto tem acesso ao Hecaton na instalação | Online |
| Rede isolada, sem acesso externo, ou política que bloqueia a saída | Manual |

Na dúvida, prefira a online: tem menos passos e nenhuma etapa humana intermediária.

## Depois de ativar

A License tem validade e é renovada pelo `sync()`. Chame `sync()` na inicialização e uma vez por dia, como descrito em [Sincronização e revogação](/sincronizacao-e-revogacao). Uma instalação sem acesso ao Hecaton (por exemplo, ativada manualmente em rede isolada) não recebe a License seguinte nem as revogações: a License deixa de valer depois do ciclo mais a carência. Para as fases da License e o que mostrar ao usuário, veja [Validade e carência](/validade-e-carencia).

Para entender de onde vêm os Modules e Features da License, veja [Contratos](/contratos).
