# Sincronização e revogação

## O `sync()`

A License é conferida localmente, então ela sozinha não fica sabendo de mudanças feitas no Hecaton. O `sync()` é a chamada que o produto faz para buscar essas mudanças:

- a **License seguinte**, depois de `expiresAt`. A renovação técnica não gera cobrança por si; ela acontece enquanto o Contract estiver ativo, com renovação automática e sem pendência vencida;
- a **revogação**, quando o Hecaton deixa de autorizar a instalação.

Mudanças de Modules e Features entram na próxima License, entregue pelo `sync()`.

No SDK Java, o `sync()` devolve um `LicenseSyncResult`:

| Resultado | Significado | O que o produto faz |
| --- | --- | --- |
| `UNCHANGED` | Nada mudou. | Nada. |
| `RENEWED` | Uma License nova foi emitida e gravada. | Nada. O SDK já passa a usar a License nova. |
| `REVOKED` | A License foi revogada. | Informar o usuário e bloquear o uso. |

```mermaid
flowchart LR
  P[Produto] -->|sync| H[Hecaton]
  H --> U[UNCHANGED]
  H --> R[RENEWED: License nova]
  H --> V[REVOKED: uso bloqueado]
```

## Com que frequência chamar

O SDK não agenda o `sync()` sozinho: quem decide quando chamar é o produto. Recomendação:

- na inicialização do produto;
- depois, uma vez por dia enquanto o produto estiver em uso.

Durante a validade, o `sync()` devolve `UNCHANGED`, a menos que haja revogação. A License seguinte só é entregue no primeiro `sync()` depois de `expiresAt`, então, com a chamada diária, a License fica em carência no máximo cerca de um dia a cada virada de ciclo. Uma revogação também é percebida em até um dia. Não chame o `sync()` a cada verificação de acesso: as verificações são locais e não precisam de rede.

## Revogação

Uma revogação só tem efeito na instalação no **próximo `sync()`**. Uma instalação que está offline não fica sabendo dela.

O limite para esse caso é a própria validade: sem sincronizar, a instalação para de funcionar depois de `graceUntil`, ou seja, `expiresAt` mais a carência. Com o padrão atual, que pode mudar, isso é até cerca de 120 dias desde o início da License atual. Veja [Validade e carência](/validade-e-carencia).

## Falha de rede no `sync()`

Se o `sync()` falhar por rede ou indisponibilidade do Hecaton, a License atual continua valendo. No SDK Java, a falha chega como `HecatonConnectionException` (rede ou resposta inesperada) ou, se o Hecaton recusar a chamada com um código, como `HecatonLicenseException`. Em ambos os casos o estado local não é alterado. Trate as duas como "tentar de novo mais tarde", a menos que o código da exceção indique outro motivo.

O produto deve:

- continuar operacional enquanto `isOperational()` for verdadeiro;
- tentar de novo mais tarde, sem bloquear o usuário;
- mostrar um aviso só se a License já estiver em carência. Fora de uma falha, a carência curta logo depois de `expiresAt` é normal e não precisa de aviso.

Veja também [Segurança](/seguranca) e [Licença e ativação](/licenca-e-ativacao).
