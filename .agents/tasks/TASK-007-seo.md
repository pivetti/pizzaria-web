# TASK-007 — SEO técnico

## Context

Metadata base existe, mas faltam canonical completo, sitemap, robots e structured data real.

## Goal

Preparar indexação local sem inventar atributos comerciais.

## Scope

Metadata, `sitemap.ts`, `robots.ts` e JSON-LD Restaurant/LocalBusiness.

## Out of scope

Rating, priceRange, openingHours e coordenadas não confirmadas.

## Acceptance criteria

- Title/description local corretos.
- Canonical usa `NEXT_PUBLIC_SITE_URL` quando configurada.
- Sitemap e robots renderizam.
- JSON-LD contém apenas nome, telefone, endereço e URL confirmados.

## Verification commands

```bash
npm run test
npm run build
```
