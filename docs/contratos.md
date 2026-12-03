# Contratos

## O que é um Contract

O Contract é o acordo com o cliente para **uma instalação** do seu Product. Ele define o que a instalação pode usar e por quanto tempo.

Cada Contract aponta para exatamente:

- um cliente;
- um Product;
- um Package, que é a oferta funcional do Product: o conjunto de Modules e Features liberados, com os valores dos parâmetros.

Um cliente pode ter vários Contracts, inclusive do mesmo Product. Se ele tem mais de uma instalação, como matriz e filial, cada uma tem o seu próprio Contract.

Toda License pertence a um Contract. Demonstrações, cortesias e homologações também usam um Contract.

```mermaid
flowchart LR
  C[Contract] --> PK[Package]
  PK --> M[Modules liberados]
  M --> F[Features e parâmetros]
  C -->|emite| L[License]
```

## Do Contract à License

O Contract é o lado comercial. A License é a autorização técnica que o produto confere localmente. Quando a instalação é ativada, o Hecaton emite uma License a partir do Contract, com os Modules, as Features e os parâmetros que o Package libera naquele momento. Veja [Licença e ativação](/licenca-e-ativacao).

A License é uma fotografia: ela não muda depois de emitida. Por isso o produto consulta o acesso com `hasModule` e `hasFeature` sobre a License que tem em mãos, e não sobre o Contract.

## O que muda no produto quando o Contract muda

Mudanças em Modules e Features, ou nos parâmetros delas, **não alteram a License atual**. Elas entram na **próxima License**, entregue pelo `sync()` depois de `expiresAt` da License em uso.

Na prática, a alteração pode levar até um ciclo completo de validade para chegar ao produto. Com o padrão atual de 90 dias, que pode mudar, esse é o tempo máximo de espera. Veja [Validade e carência](/validade-e-carencia) e [Sincronização e revogação](/sincronizacao-e-revogacao).

Planeje as mudanças contando com essa espera. Não espere que o `sync()` traga a alteração imediatamente.

## Encerramento do Contract

Um Contract pode ser encerrado na data de término ou manualmente. Encerrar:

- impede novas Licenses e a renovação técnica;
- **não revoga** as Licenses já emitidas, que seguem valendo até `expiresAt` e `graceUntil`.

Para interromper o uso de imediato, é preciso revogar a License.

Uma nova relação com o cliente exige um novo Contract.

## Ver também

- [Catálogo](/catalogo)
- [Validade e carência](/validade-e-carencia)
