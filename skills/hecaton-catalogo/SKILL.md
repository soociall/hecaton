---
name: hecaton-catalogo
description: Use ao implementar, renomear ou mudar uma área ou funcionalidade licenciável de um produto que usa o SDK do Hecaton (hasModule/hasFeature), ou ao editar o hecaton.yaml. Mantém o catálogo de Modules e Features do produto em arquivo e as constantes de key no código.
---

# Catálogo do produto no Hecaton

O catálogo licenciável do produto (Modules, Features e parâmetros) mora em `hecaton.yaml`, na raiz do repositório. O desenvolvedor importa esse arquivo na tela do Product no Hecaton. O código consulta a licença pelo SDK usando os mesmos `key` do arquivo.

## Quando agir

Ao implementar ou mudar algo que o cliente pode ter ou não ter conforme o pacote contratado:

1. Decida se é Module ou Feature (regra abaixo).
2. Atualize `hecaton.yaml`.
3. Use o `key` no código por meio de constantes.
4. Ao terminar, lembre o desenvolvedor de importar o arquivo (seção final).

## Module ou Feature

- **Module** é uma área funcional do produto (ex.: `financeiro`, `relatorios`). Ao ter o Module, o cliente recebe as funcionalidades básicas dele.
- **Feature** é uma funcionalidade gerenciável dentro de um Module, que pode ser vendida ou limitada à parte (ex.: `exportar`, `assinatura-digital`).
- Operações comuns do Module (criar, listar, editar, excluir registros, telas básicas) **não** viram Feature. Fazem parte do Module.
- Uma Feature pertence a um único Module. Se algo equivalente for necessário em outro Module, crie outra Feature nele.
- Na dúvida, não crie a Feature e pergunte ao desenvolvedor.

## Formato do `hecaton.yaml`

```yaml
format: hecaton-catalog/1
product: Sistema X          # informativo; não identifica o Product
modules:
  - key: relatorios
    name: Relatórios
    description: Relatórios gerenciais
    features:
      - key: exportar
        name: Exportar relatórios
        parameters:
          - key: formato
            label: Formato
            type: OPTION
            options: [PDF, XLSX]
          - key: limite
            type: NUMBER
            unit: linhas
            allowUnlimited: true
      - key: agendar
        name: Agendar envio
        parameters:
          - key: porEmail
            label: Envio por e-mail
            type: BOOLEAN
```

Regras:

- `format` é sempre `hecaton-catalog/1`. Outra versão é recusada.
- Module: `key` e `name` obrigatórios; `description` e `features` opcionais.
- Feature: `key` e `name` obrigatórios; `description` e `parameters` opcionais.
- `key` de Module e Feature: `^[a-z][a-z0-9_-]{0,62}$` (minúsculas, dígitos, `_` e `-`, começando por letra). Único no Product (Module) ou no Module (Feature).
- Não escreva `active`, IDs ou datas. O arquivo não controla esses campos.

### Parâmetros

Cada parâmetro tem `key`, `type` e `label` opcional. O `key` do parâmetro segue `^[a-zA-Z][a-zA-Z0-9_-]{0,62}$` (aceita camelCase, `_` e `-`) e é único na Feature.

| `type` | Campos | Valor no Package |
| --- | --- | --- |
| `NUMBER` | `allowUnlimited` obrigatório (`true`/`false`); `unit` opcional | número, ou `UNLIMITED` se permitido |
| `BOOLEAN` | nenhum | `true`/`false` |
| `OPTION` | `options` obrigatório: lista não vazia de textos não vazios e sem repetição | uma das opções |

O Hecaton não valida mínimo, máximo ou regra de negócio. Essa interpretação fica no produto.

## Regras que não podem ser quebradas

- **Nunca mude o `key`** de Module, Feature ou parâmetro já publicado. Licenças emitidas usam esse `key`; mudá-lo cria outro item e quebra o acesso. Para corrigir o texto, mude `name`, `description` ou `label`.
- **Nunca apague entradas** do arquivo. A importação não remove nem inativa nada; a inativação é feita manualmente no Hecaton pelo desenvolvedor. Se algo deixou de existir, avise o desenvolvedor.
- Evite trocar o `type` de um parâmetro existente. A importação substitui a definição inteira e isso afeta os Packages que já têm valor. Se for necessário, avise o desenvolvedor.
- Campo opcional removido do arquivo (`description`, `label`, `unit`) não limpa o valor no Hecaton. Limpar é feito na tela.

## Uso no código (Java)

Concentre os `key` em constantes ou enums. Não escreva o `key` como texto solto no meio do código.

```java
public final class Catalogo {
    public static final String MODULO_RELATORIOS = "relatorios";
    public static final String FEATURE_EXPORTAR = "exportar";
    public static final String PARAM_FORMATO = "formato";
    public static final String PARAM_LIMITE = "limite";

    private Catalogo() {
    }
}
```

```java
access.hasModule(Catalogo.MODULO_RELATORIOS, features -> {
    features.hasFeature(Catalogo.FEATURE_EXPORTAR, parameters -> {
        final String formato = parameters.getOption(Catalogo.PARAM_FORMATO);
        final LicenseNumber limite = parameters.getNumber(Catalogo.PARAM_LIMITE);
        // limite.isUnlimited() ou limite.value()
    });
});
```

- `hasModule`/`hasFeature` sem callback devolvem `boolean`.
- `getBoolean`, `getNumber` e `getOption` devem casar com o `type` do arquivo.
- Todo `key` usado no código deve existir em `hecaton.yaml`, e vice-versa para o que foi implementado.

## Ao terminar

Diga ao desenvolvedor, no fim da resposta:

> `hecaton.yaml` mudou. Importe o arquivo no Hecaton: tela do Product → "Importar arquivo" → confira a prévia (o que será criado, atualizado e os avisos) → confirme. Depois inclua os novos Modules e Features nos Packages que devem oferecê-los.
