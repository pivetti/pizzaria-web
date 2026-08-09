# AGENTS.md

Este arquivo é o contrato operacional para qualquer agente que trabalhe neste repositório. Leia-o antes de alterar código, dados, conteúdo, dependências ou documentação.

## Produto atual

A Chefia Pizzaria é, nesta fase, uma vitrine comercial com cardápio, montador de pedido e encaminhamento do resumo pelo WhatsApp. Não há backend transacional, banco de dados, pagamento online ou confirmação automática de pedidos.

## Stack obrigatória

- Next.js 16
- React 19
- TypeScript em modo estrito
- Tailwind CSS 4
- App Router

Não migrar para outra framework, não converter para Vite e não substituir o Next.js.

## Arquitetura

- `src/app/(site)`: páginas e layout públicos.
- `src/app/admin`: painel exclusivamente demonstrativo; não é um sistema operacional real.
- `src/app/layout.tsx` e `src/app/globals.css`: layout raiz, metadata compartilhada e tokens/estilos globais.
- `src/components/home`: seções da home.
- `src/components/layout`: header, footer, navegação e layouts.
- `src/components/ui`: componentes visuais reutilizáveis do site público.
- `src/components/admin`: componentes exclusivos do painel demonstrativo.
- `src/features/order`: montador, tipos, cálculos, validação, dados e integração do pedido.
- `src/features/admin`: contratos, serviço, repositórios e dados demonstrativos do admin.
- `src/data`: dados institucionais públicos confirmados.
- `src/lib`: utilidades e constantes compartilhadas.
- `src/types`: tipos públicos compartilhados.
- `public`: assets estáticos públicos.
- `tests`: testes unitários/integração.
- `e2e`: testes Playwright e baselines visuais.
- `.agents/tasks`: unidades de trabalho autônomas.
- `docs`: contexto permanente de produto, arquitetura, regras e design.

## Regras obrigatórias

- Não alterar regras de negócio sem necessidade explícita.
- Não inventar produtos, preços, promoções, avaliações, horários, regiões de entrega, taxas, pedido mínimo, formas de pagamento ou outros dados comerciais.
- Não apresentar imagens genéricas como fotos reais da Chefia.
- Dados ausentes devem produzir seção oculta ou estado vazio honesto.
- O pedido desta versão termina no WhatsApp e não pode parecer processado ou confirmado pelo site.
- Não gerar número de pedido falso, delay de processamento falso ou status operacional falso no site público.
- Não implementar autenticação fake.
- O admin deve permanecer claramente demonstrativo e sem link na navegação pública.
- Preservar dados pessoais apenas pelo tempo necessário para montar a mensagem; não ampliar persistência sem decisão explícita.
- Validar URLs externas e usar `noopener noreferrer` quando abrirem nova aba.
- Mobile-first; validar 375, 390, 768, 1024 e 1440 px.
- Preservar acessibilidade: HTML semântico, landmarks, labels, teclado, foco visível, contraste, touch targets e reduced motion.
- Server Components por padrão; usar Client Components somente quando interação ou API do navegador exigir.
- Reutilizar componentes e tokens existentes antes de criar novos.
- Evitar dependências para funcionalidades que cabem em código pequeno e testável.
- Não fazer refactors não relacionados nem alterar arquivos do admin sem necessidade para a vitrine.
- Nunca incluir secrets no repositório.

## Arquivos protegidos e gerados

- Não editar `.agents/skills/**`; são ferramentas vendorizadas. Novas tasks pertencem somente a `.agents/tasks/**`.
- Não editar `.next/**`, `node_modules/**` ou `next-env.d.ts` manualmente.
- Alterar `package-lock.json` somente por comandos do gerenciador de pacotes.
- Editar `src/app/globals.css` de forma localizada, pois ele atende simultaneamente vitrine e admin.
- Preservar `src/app/admin/**`, `src/components/admin/**` e `src/features/admin/**` em tarefas exclusivas da vitrine.
- Não substituir `public/og.png` sem uma mudança de asset intencional e validada.

## Conteúdo e cardápio

- A fonte pública do cardápio deve distinguir conteúdo confirmado de fixtures de teste/desenvolvimento.
- Não duplicar produtos entre `src/data` e `src/features/order`; manter uma única fonte pública tipada.
- Somente produtos explicitamente configurados como reais podem aparecer em produção.
- Todo valor exibido deve vir da fonte de dados do cardápio, nunca de texto duplicado em componentes.
- O total do navegador é estimativo e deve ser descrito como tal.

## Processo de trabalho

Use ciclos curtos:

1. ANALYZE
2. PLAN
3. IMPLEMENT
4. VERIFY
5. FIX
6. VERIFY AGAIN

Antes de editar, identifique os menores arquivos necessários. Após cada grupo lógico, execute as verificações relevantes.

## Pipeline obrigatório

Toda alteração deve passar por:

```bash
npm run verify
```

Quando a mudança afetar UI pública, execute também os testes E2E/visuais relevantes e revise screenshots atualizados intencionalmente.

Nenhuma tarefa pode ser declarada concluída com lint, typecheck, testes, E2E ou build quebrados. Não aceite “parece funcionar” como critério.

## Definição de DONE

**DONE = implementação + validação.**

Uma tarefa só está concluída quando os critérios de aceite estão implementados, os comandos de verificação foram executados e as limitações/dados pendentes foram documentados.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
