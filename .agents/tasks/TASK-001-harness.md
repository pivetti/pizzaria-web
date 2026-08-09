# TASK-001 — Harness do projeto

## Context

O projeto precisa de contexto persistente e um contrato verificável para agentes.

## Goal

Criar `AGENTS.md`, documentação de produto/arquitetura/regras/design e tasks autônomas.

## Scope

Contrato operacional, `docs/*.md` e `.agents/tasks/*.md`.

## Out of scope

Alterações funcionais ou visuais da vitrine.

## Acceptance criteria

- Stack, arquitetura, regras, limites e definição de DONE documentados.
- Produto, arquitetura, negócio e design documentados sem dados inventados.
- Tasks possuem contexto, objetivo, escopo, fora de escopo, aceite e verificação.

## Verification commands

```bash
npm run lint
npm run typecheck
```
