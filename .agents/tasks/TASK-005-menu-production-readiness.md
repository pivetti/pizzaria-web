# TASK-005 — Cardápio pronto para dados reais

## Context

O cardápio existente contém produtos e preços declarados provisórios.

## Goal

Garantir que produção só exiba produtos confirmados e aceite estado vazio honesto.

## Scope

Fonte tipada de menu, categorias, cards, personalizações e cálculo estimativo.

## Out of scope

Inventar ou pesquisar cardápio/preços; CMS ou banco.

## Acceptance criteria

- Nenhum item provisório aparece em produção.
- Estado vazio orienta contato/retorno sem alegação falsa.
- Modelo suporta imagem, variantes e opções.
- Test fixtures permanecem exclusivas dos testes.

## Verification commands

```bash
npm run test
npm run test:e2e -- --grep "cardápio|pedido"
```
