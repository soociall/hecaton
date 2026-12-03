# Catálogo

O catálogo descreve o que o seu produto pode licenciar: os Modules, as Features e os parâmetros de cada uma. Ele fica em um arquivo `hecaton.yaml` na raiz do repositório do produto e é importado na tela do Product no Hecaton. O código do produto consulta a licença pelo [SDK Java](/sdk-java) usando os mesmos `key` do arquivo.

## Module ou Feature

- **Module** é uma área funcional do produto (por exemplo, `financeiro` ou `relatorios`). Quem tem o Module recebe as funcionalidades básicas dele.
- **Feature** é uma funcionalidade gerenciável dentro de um Module, que pode ser vendida ou limitada à parte (por exemplo, `exportar` ou `assinatura-digital`).
- Operações comuns do Module (criar, listar, editar e excluir registros, telas básicas) não viram Feature. Fazem parte do Module.
- Uma Feature pertence a um único Module. Se algo equivalente for necessário em outro Module, crie outra Feature nele.

## Formato do arquivo

```yaml
format: hecaton-catalog/1
product: Sistema X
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

Regras do arquivo:

- `format` é sempre `hecaton-catalog/1`. Outra versão é recusada.
- `product` é informativo e não identifica o Product.
- Module: `key` e `name` são obrigatórios; `description` e `features` são opcionais.
- Feature: `key` e `name` são obrigatórios; `description` e `parameters` são opcionais.
- O `key` de Module e de Feature segue `^[a-z][a-z0-9_-]{0,62}$` (minúsculas, dígitos, `_` e `-`, começando por letra). É único no Product (Module) ou no Module (Feature).
- Não escreva `active`, IDs ou datas. O arquivo não controla esses campos.

### Parâmetros

Cada parâmetro tem `key`, `type` e, opcionalmente, `label`. O `key` segue `^[a-zA-Z][a-zA-Z0-9_-]{0,62}$` e é único na Feature.

| `type` | Campos | Valor no Package |
| --- | --- | --- |
| `NUMBER` | `allowUnlimited` obrigatório (`true` ou `false`); `unit` opcional | número, ou `UNLIMITED` se permitido |
| `BOOLEAN` | nenhum | `true` ou `false` |
| `OPTION` | `options` obrigatório: lista não vazia de textos não vazios e sem repetição | uma das opções |

O Hecaton não valida mínimo, máximo nem regra de negócio. Essa interpretação fica no produto.

## Importar na tela do Product

1. Abra o Product e escolha **Importar arquivo**.
2. Envie o `hecaton.yaml`.
3. Confira a prévia: o que será criado, o que será atualizado e os avisos.
4. Confirme a importação.
5. Inclua os novos Modules e Features nos Packages que devem oferecê-los.

Se o arquivo tiver erros, todos são listados juntos e nada é importado.

## Regras que não podem ser quebradas

- **Nunca mude o `key`** de Module, Feature ou parâmetro já publicado. As licenças emitidas usam esse `key`; mudá-lo cria outro item e quebra o acesso. Para corrigir um texto, mude `name`, `description` ou `label`.
- **Nunca apague entradas** do arquivo. A importação não remove nem inativa nada; a inativação é feita manualmente no Hecaton. Se algo deixou de existir, avise quem administra o Product.
- Evite trocar o `type` de um parâmetro existente: a importação substitui a definição inteira e isso afeta os Packages que já têm valor.
- Remover do arquivo um campo opcional (`description`, `label`, `unit`) não limpa o valor no Hecaton. Limpar é feito na tela.

## Usar a skill com o Claude Code

A skill `hecaton-catalogo` ensina o Claude Code a manter o `hecaton.yaml` e as constantes de `key` no código do produto, seguindo as regras acima. Para instalá-la no seu repositório:

```bash
mkdir -p .claude/skills && tmp=$(mktemp -d) && git clone --depth 1 https://github.com/soociall/hecaton.git "$tmp" && cp -r "$tmp/skills/hecaton-catalogo" .claude/skills/
```

Depois de uma mudança no catálogo, a skill lembra de importar o arquivo no Hecaton.
