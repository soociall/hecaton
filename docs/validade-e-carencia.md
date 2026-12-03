# Validade e carência

## Direito comercial e validade técnica

São duas coisas diferentes:

- **Direito comercial:** o que o cliente contratou. Pode ter prazo ou ser perpétuo.
- **Validade técnica:** o prazo do token da License. É sempre limitado, mesmo quando o direito comercial é perpétuo.

Enquanto o Contract estiver ativo, com renovação automática e sem pendência vencida, a License seguinte é entregue nas sincronizações. Essa renovação técnica não gera cobrança por si e não é assinatura nem renovação comercial: ela só confirma, de tempos em tempos, que a instalação continua autorizada. Veja [Sincronização e revogação](/sincronizacao-e-revogacao).

## Linha do tempo

Cada License tem duas datas:

- `expiresAt`: fim da validade;
- `graceUntil`: fim da carência, um período extra depois de `expiresAt` em que o produto continua funcionando.

```mermaid
flowchart LR
  E[License emitida] -->|validade| X[expiresAt]
  X -->|carência| G[graceUntil]
  G -->|sem renovação| B[Bloqueio]
```

::: info Padrão atual, pode mudar
Hoje a License vale **90 dias** e a carência é de **30 dias**. Esses valores são política e podem mudar. Não fixe esses números no produto: leia sempre `expiresAt` e `graceUntil` da License.
:::

Durante a validade, o `sync()` não troca a License. Depois de `expiresAt`, o primeiro `sync()` bem-sucedido entrega a License seguinte, que continua o ciclo: a data da consulta não desloca o ciclo. Por isso é normal a License ficar em carência por pouco tempo a cada virada de ciclo, até o próximo `sync()`.

## Funcionamento offline

A conferência da License é local, então o produto não depende de estar conectado ao Hecaton. Uma instalação sem rede continua funcionando enquanto a License estiver operacional, ou seja, até `graceUntil`.

Com o padrão atual, isso dá uma janela de até cerca de 120 dias desde o início da License atual. Depois disso, a instalação precisa sincronizar para voltar a funcionar.

## O que o produto mostra em cada fase

| Fase | Período | Estado no SDK Java | O produto libera? | O que mostrar ao usuário |
| --- | --- | --- | --- | --- |
| Válida | Até `expiresAt` | `isValid()` verdadeiro | Sim | Nada. Uso normal. |
| Em carência | De `expiresAt` até `graceUntil` | `isInGracePeriod()` verdadeiro | Sim | Nada logo depois de `expiresAt`, porque a virada de ciclo é normal. Se a carência passar de alguns dias, ou se o `sync()` falhar nessa fase, um aviso de que a licença precisa ser renovada até a data de `graceUntil`, pedindo para conectar o produto à internet. |
| Bloqueada | Depois de `graceUntil` | `isOperational()` falso | Não | Mensagem de que a licença expirou, com a opção de sincronizar de novo ou reativar. |

Use `isOperational()` para decidir se o produto libera o uso. Ele é verdadeiro na fase válida e na carência. Use `isInGracePeriod()` só para decidir se mostra o aviso.

Veja também [Segurança](/seguranca) e [Licença e ativação](/licenca-e-ativacao).
