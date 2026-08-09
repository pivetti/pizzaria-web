# TASK-009 — Auditoria de produção

## Context

A vitrine só pode ser entregue após validação completa e auditoria de dependências/conteúdo.

## Goal

Executar pipeline, revisar segurança, mocks públicos, performance e documentação de deploy.

## Scope

Scripts, README, audit npm, buscas de conteúdo e relatório final.

## Out of scope

Upgrades major forçados ou correções não relacionadas.

## Acceptance criteria

- `npm run verify` e build passam.
- Vulnerabilidades altas são corrigidas ou justificadas.
- Nenhum conteúdo comercial fictício público.
- Variáveis e limitações documentadas.

## Verification commands

```bash
npm run verify
npm audit --omit=dev
rg -n -i "mock|demo|fictício|provisório|em desenvolvimento|a definir|Date.now" src/app/\(site\) src/components/home src/features/order src/data
```
