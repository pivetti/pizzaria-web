# TASK-004 — Dados reais do site

## Context

Telefone, nome e endereço são confirmados; outros dados comerciais não foram fornecidos.

## Goal

Centralizar dados reais, mapa e condições de disponibilidade sem inventar conteúdo.

## Scope

`src/data`, tipos e componentes que consomem dados institucionais.

## Out of scope

Horários, Instagram, entrega, pagamento, avaliações e promoções não fornecidos.

## Acceptance criteria

- Endereço real e link Google Maps funcionam.
- Campos ausentes não renderizam.
- Telefone/WhatsApp permanecem corretos.

## Verification commands

```bash
npm run test
npm run test:e2e -- --grep "contato|mapa"
```
