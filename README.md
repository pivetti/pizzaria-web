# Chefia Pizzaria — vitrine comercial

Vitrine institucional da Chefia Pizzaria em Clevelândia — PR. A aplicação apresenta informações confirmadas, prepara o cardápio para dados reais e monta solicitações de pedido/reserva para o WhatsApp.

Esta versão não possui banco, backend transacional, autenticação, pagamento online, estoque ou confirmação automática. Abrir o WhatsApp não significa que o pedido ou a reserva foi confirmado.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Vitest
- Playwright

Consulte [AGENTS.md](./AGENTS.md) antes de modificar o projeto. Contexto adicional está em `docs/` e as unidades de trabalho em `.agents/tasks/`.

## Ambiente local

Requisitos:

- Node.js 20.9 ou superior.
- npm compatível com o lockfile.

```bash
npm ci
npx playwright install chromium
npm run dev
```

Abra `http://localhost:3000`.

## Variáveis

Crie `.env.local` somente quando necessário:

```dotenv
NEXT_PUBLIC_SITE_URL=https://seudominio.com.br
```

`NEXT_PUBLIC_SITE_URL` habilita canonical absoluto, Open Graph, sitemap e structured data com a origem final. Não há secrets nesta versão e nenhum deve ser salvo no repositório.

## Verificação

Pipeline completo:

```bash
npm run verify
```

Comandos individuais:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run test:visual
npm run build
```

Para atualizar baselines visuais após uma mudança intencional:

```bash
npm run test:visual:update
```

Revise os diffs das imagens antes de versioná-las.

## Dados de produção

Nome, telefone e endereço estão centralizados em `src/data/site.ts`. O cardápio tipado fica em `src/features/order/data/menu.ts`.

Produtos, preços, variantes, opções e modalidades de atendimento só devem ser ativados após confirmação oficial. Enquanto esses dados não forem fornecidos, o site exibe um estado vazio honesto e mantém o contato direto pelo WhatsApp.

Ainda dependem de dados reais:

- cardápio e preços;
- fotografias dos produtos;
- disponibilidade de retirada/delivery;
- taxa/região de entrega e pedido mínimo;
- horários;
- formas de pagamento aceitas;
- Instagram e história oficial.

## Deploy

1. Configure `NEXT_PUBLIC_SITE_URL` com HTTPS e domínio final.
2. Execute `npm ci` e `npx playwright install chromium` no ambiente de validação.
3. Execute `npm run verify`.
4. Publique o build Next.js em uma plataforma com Node.js compatível.
5. Valide `/robots.txt`, `/sitemap.xml`, metadata, WhatsApp e Google Maps no domínio final.

O painel `/admin` permanece demonstrativo, sem autenticação e sem persistência. `noindex` não é uma barreira de segurança; ele não deve ser divulgado como ferramenta operacional.
