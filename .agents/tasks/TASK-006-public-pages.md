# TASK-006 — Páginas públicas

## Context

Contato, reservas, sobre e footer contêm estados provisórios.

## Goal

Entregar páginas públicas honestas, úteis, acessíveis e com jornada de WhatsApp.

## Scope

Contato, reservas, localização, footer, privacidade e termos.

## Out of scope

História, fotos, horários ou políticas comerciais não fornecidas.

## Acceptance criteria

- Reserva gera solicitação estruturada e aguarda confirmação humana.
- Páginas legais correspondem ao funcionamento real.
- Links legais aparecem no footer.
- Nenhum texto público promete funcionalidade inexistente.

## Verification commands

```bash
npm run test:e2e -- --grep "contato|reserva|legal"
npm run build
```
