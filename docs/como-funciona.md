# Como funciona

O Hecaton emite uma licença assinada para cada instalação de um produto. O produto confere a assinatura com a chave pública, libera o que o contrato permite e sincroniza com o Hecaton de tempos em tempos.

```mermaid
flowchart LR
  H[Hecaton] -->|emite License assinada| P[Produto]
  P -->|confere a assinatura| V[Conferência local com a chave pública]
  P -->|sincroniza periodicamente| H
```

A conferência da assinatura acontece dentro do produto, por isso ele continua funcionando offline dentro da validade e da carência. Veja [Validade e carência](/validade-e-carencia) e [Sincronização e revogação](/sincronizacao-e-revogacao).

## Glossário

| Termo | Significado |
| --- | --- |
| Product | O software licenciado, por exemplo um sistema que você vende. |
| Module | Uma parte do Product que pode ser contratada. |
| Feature | Uma funcionalidade gerenciável dentro de um Module. |
| Parâmetros | Valores tipados de uma Feature, como limites ou opções, definidos para cada contrato. |
| Contract | O acordo com o cliente para uma instalação: define o que está liberado e por quanto tempo. |
| License | A autorização assinada emitida a partir do Contract, com o que a instalação pode usar. |
| Instalação | Uma cópia do Product em uso por um cliente, associada a um Contract. |

Mais detalhes em [Catálogo](/catalogo), [Contratos](/contratos) e [Licença e ativação](/licenca-e-ativacao).

## Fluxo de alto nível

1. Cadastre o Product e o catálogo (Modules, Features e parâmetros).
2. Cadastre o cliente e o Contract com o que ele contratou.
3. Ative a instalação, o que emite a License para ela.
4. O produto consulta o acesso: confere a License e, periodicamente, sincroniza com o Hecaton.

Para integrar um produto Java, siga o [SDK Java](/sdk-java).
