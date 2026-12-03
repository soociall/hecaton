# Segurança

Esta página explica a segurança do ponto de vista de quem integra um produto: o que configurar, o que conferir e o que fazer quando algo falha.

## A License é um token assinado

A License de cada instalação é um token JWT assinado pelo Hecaton. O token traz o que a instalação pode usar (Modules, Features e parâmetros) e as datas de validade.

O produto confere a assinatura **localmente**, com a `productPublicKey` do Product. Não é preciso consultar o Hecaton a cada verificação de acesso, e o produto não guarda nenhum segredo capaz de emitir ou alterar uma License.

```mermaid
flowchart LR
  H[Hecaton] -->|assina a License| T[License da instalação]
  T --> C{Assinatura confere com a productPublicKey?}
  C -->|sim| O[License operacional]
  C -->|não| R[License rejeitada]
```

## O que é rejeitado

A License é rejeitada, e não libera nada, quando:

- o conteúdo do token foi alterado depois da emissão;
- o token foi emitido para outro Product;
- o token não pertence à instalação em que está sendo usado.

Cada instalação tem uma identidade própria. Uma License pertence a uma instalação e não serve para outra.

## O que o integrador guarda

| Item | Onde fica | Pode ir para o repositório? |
| --- | --- | --- |
| Product ID | Código ou configuração do produto | Sim |
| `productPublicKey` | Código ou configuração do produto | Sim. Ela é pública. |
| Arquivo de licença da instalação | Máquina do cliente, no local definido pelo produto | **Não.** É exclusivo de cada instalação. |

O arquivo de licença é gravado na ativação e atualizado nas sincronizações. Não o versione, não o inclua no instalador e não o copie entre clientes: cada instalação precisa da sua própria ativação.

## Quando a assinatura não confere

Se a License não passar na conferência, ela não fica operacional e o produto não libera nenhum Module. No SDK Java, uma License guardada que não passa na conferência resulta em `NOT_ACTIVATED` (`isOperational()` retorna `false`), sem lançar exceção. A `HecatonLicenseException` só aparece ao instalar um token ou ao ativar.

O que o produto deve fazer:

1. Mostrar ao usuário uma mensagem clara de que a licença não é válida para esta instalação.
2. Oferecer a opção de reativar, online ou pela ativação manual. Veja [Licença e ativação](/licenca-e-ativacao).
3. Não liberar funcionalidades enquanto a License não estiver operacional.

Veja também [Validade e carência](/validade-e-carencia).
