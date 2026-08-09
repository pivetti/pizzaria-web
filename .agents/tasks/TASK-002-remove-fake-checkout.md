# TASK-002 — Remover checkout falso

## Context

O fluxo antigo espera artificialmente, cria número com `Date.now()` e salva uma confirmação em sessão.

## Goal

Eliminar qualquer aparência de processamento ou confirmação automática.

## Scope

Fluxo público de pedido, tipos e storage relacionados à confirmação falsa.

## Out of scope

Backend, número real de pedido e pagamento.

## Acceptance criteria

- Nenhum delay ou número falso.
- Nenhuma confirmação persistida em session/localStorage.
- Nenhuma página afirma que o pedido foi recebido.

## Verification commands

```bash
npm run test
npm run test:e2e -- --grep "pedido"
npm run build
```
