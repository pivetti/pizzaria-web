# Arquitetura

## Visão geral

A aplicação é uma vitrine frontend monolítica em Next.js 16 com App Router, React 19, TypeScript estrito e Tailwind CSS 4. Não existem rotas de API, ORM, banco de dados, Server Actions transacionais ou gateway de pagamento.

O único encaminhamento externo de dados comerciais ocorre quando a própria pessoa aciona um link para o WhatsApp. Google Maps também é usado somente como link externo.

## Estrutura

- `src/app/layout.tsx`: documento raiz, fontes e metadata compartilhada.
- `src/app/(site)`: route group público com home, cardápio, pedido, reservas, contato, sobre, privacidade e termos.
- `src/app/(site)/layout.tsx`: header/footer públicos e structured data `Restaurant` limitado aos dados confirmados.
- `src/app/admin`: painel demonstrativo independente da vitrine.
- `src/app/robots.ts` e `src/app/sitemap.ts`: artefatos técnicos de SEO.
- `src/components/home`: seções editoriais da home.
- `src/components/layout`: header, footer, logo, menu e estrutura de páginas internas.
- `src/components/ui`: componentes visuais reutilizáveis do site público.
- `src/features/order`: tipos, montador, personalização, cálculos, validação e formatação do pedido para WhatsApp.
- `src/features/admin`: contratos, serviço, repositórios e dados exclusivamente demonstrativos do admin.
- `src/data/site.ts`: fonte de verdade para nome, telefone, WhatsApp, endereço e demais dados institucionais confirmados.
- `src/features/order/data/menu.ts`: fonte única do cardápio público e da configuração de retirada/delivery.
- `src/lib`: utilidades compartilhadas para metadata e WhatsApp.
- `src/app/globals.css`: tokens primitivos/semânticos, componentes CSS e estilos administrativos escopados por `.admin-root`.

## Dados públicos implementados

### Dados institucionais

`src/data/site.ts` contém os dados confirmados usados pelo site, metadata e structured data. Campos comerciais ainda desconhecidos permanecem `null` e seus consumidores não renderizam blocos vazios.

### Cardápio

`src/features/order/data/menu.ts` é a única fonte pública para:

- categorias;
- produtos;
- variantes e preços;
- grupos de personalização;
- disponibilidade do produto;
- disponibilidade de retirada/delivery;
- taxa de entrega, quando confirmada.

O estado atual é intencionalmente vazio:

- `menuProducts` é `[]`;
- `pickupEnabled` é `false`;
- `deliveryEnabled` é `false`;
- nenhuma taxa de entrega foi definida.

A home, `/cardapio` e `/pedido` consomem essa mesma fonte. Com os dados atuais, produtos e modalidades não aparecem e as páginas mostram um estado vazio honesto com acesso ao WhatsApp. Fixtures de teste não são importadas por essa fonte.

## Fluxo do pedido

```text
menu.ts
  → OrderFlow (estado React efêmero)
  → ProductCustomizationModal
  → calculate-order.ts + order-validation.ts
  → whatsapp-order.ts
  → URL wa.me exibida como ação explícita
  → usuário decide abrir, revisar e enviar no WhatsApp
```

O montador é um Client Component porque mantém carrinho/formulário e usa APIs do navegador. Cálculo, validação e formatação da mensagem ficam em funções puras e testáveis.

O botão final é um link externo explícito. O site não envia a mensagem em segundo plano, não cria pedido, não gera número ou status e não apresenta confirmação automática. O total é estimativo; uma taxa desconhecida permanece `null` e é descrita como “a confirmar”, nunca convertida em valor inventado.

## Estado e privacidade

- Carrinho, cliente e endereço existem somente no estado React da página aberta.
- Não há `localStorage` ou `sessionStorage` no fluxo público de pedido.
- Não existe rota `/pedido/confirmado` nem objeto de pedido persistido.
- Não há cookie de cliente, sessão pública ou armazenamento no servidor.
- Nome, telefone e endereço são usados somente para compor a mensagem que a pessoa decide abrir no WhatsApp.

O admin ainda usa `localStorage` apenas para preferências visuais de unidade/sidebar. Isso não representa autenticação nem persistência operacional.

## Reservas

`src/app/(site)/reservas/reservation-form.tsx` mantém os campos no formulário do navegador, cria uma mensagem estruturada e abre a URL do WhatsApp somente após o envio explícito do formulário. A interface informa que a solicitação não garante reserva e depende da confirmação humana da Chefia.

## Site público e admin

O route group `(site)` compartilha o layout editorial público. O admin possui layout, componentes, tokens e mocks próprios e não é importado pela vitrine.

`src/app/admin/layout.tsx` define `noindex`, e `src/app/robots.ts` desautoriza crawling de `/admin`. Essas medidas tratam indexação, não acesso. A rota continua diretamente acessível por URL porque não existe autenticação, middleware de sessão ou autorização server-side. O admin deve ser entendido exclusivamente como demonstração e não aparece na navegação pública.

## SEO e configuração de ambiente

- `NEXT_PUBLIC_SITE_URL` define a origem usada em canonical, Open Graph, sitemap e structured data.
- Sem essa variável, o sitemap usa `http://localhost:3000` como fallback de desenvolvimento e canonicals absolutos são omitidos.
- `src/app/(site)/layout.tsx` publica apenas nome, telefone e endereço confirmados no JSON-LD; não inventa rating, `priceRange`, horários ou coordenadas.
- `src/app/sitemap.ts` lista somente rotas públicas.
- `src/app/robots.ts` referencia o sitemap e desautoriza `/admin`.

## Verificação

- Vitest cobre cálculo, validação e geração das URLs/mensagens do WhatsApp com fixtures sintéticas isoladas em `tests/`.
- Playwright cobre jornadas públicas, responsividade e regressão visual em `e2e/`.
- Screenshots de home, cardápio e pedido ficam em `e2e/__screenshots__`.
- O pipeline obrigatório é `npm run verify`: lint → typecheck → unitários → E2E → build.

## Pontos de extensão futura

- Preencher `menu.ts` com dados confirmados ou substituir sua implementação por CMS/API preservando os tipos.
- Configurar retirada/delivery somente após receber regras comerciais reais.
- Adicionar cálculo server-side de disponibilidade, área e taxa de entrega em uma fase transacional.
- Criar autenticação, autorização e repositórios reais antes de tornar o admin operacional.
- Conectar pagamentos apenas com backend, webhooks, idempotência e validação server-side.

## Limites de alteração

Preservar o admin demonstrativo quando a tarefa for pública. Não importar mocks ou fixtures para `src/features/order/data/menu.ts`, não reestruturar `globals.css` ou contratos amplos do admin sem necessidade e manter mudanças no domínio de pedido pequenas, tipadas e cobertas por testes.
