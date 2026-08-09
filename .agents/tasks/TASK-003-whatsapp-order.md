# TASK-003 — Pedido pelo WhatsApp

## Context

A conversão comercial desta versão ocorre no WhatsApp oficial.

## Goal

Gerar mensagem estruturada a partir do carrinho e abrir `wa.me` sem envio automático.

## Scope

Formatter/URL testável, resumo, dados mínimos e CTA final.

## Out of scope

Persistência, confirmação, pagamento e webhook.

## Acceptance criteria

- Mensagem contém itens, personalizações, modalidade, cliente e total estimado.
- Nenhum dado fictício é hardcoded no formatter.
- URL usa o número configurado e `encodeURIComponent`/`URLSearchParams` corretamente.
- Testes não enviam mensagem.

## Verification commands

```bash
npm run test
npm run test:e2e -- --grep "WhatsApp"
```
