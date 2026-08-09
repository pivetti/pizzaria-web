# TASK-008 — Harness de testes

## Context

O projeto não possui testes automatizados.

## Goal

Adicionar unitários essenciais, Playwright E2E, responsividade e baselines visuais estáveis.

## Scope

Vitest quando útil, Playwright, fixtures internas, configs e scripts.

## Out of scope

Testar o envio real pelo WhatsApp ou o admin completo.

## Acceptance criteria

- Home, cardápio, pedido, contato e mobile cobertos.
- URL/mensagem do WhatsApp validada sem navegação externa real.
- Screenshots das seis páginas/visões mínimas versionados.
- Ausência de overflow óbvio verificada.

## Verification commands

```bash
npm run test
npm run test:e2e
npm run test:visual
```
