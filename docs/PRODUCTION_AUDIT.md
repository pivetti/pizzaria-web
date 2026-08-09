# Auditoria de produção

Data da revisão: 9 de agosto de 2026.

## Resumo executivo

A vitrine pública não simula mais criação, processamento, pagamento ou confirmação de pedidos. O fluxo implementado é explícito: o navegador monta um resumo e oferece um link para o WhatsApp; a pessoa ainda decide revisar e enviar a mensagem, e a equipe da Chefia confirma o atendimento.

O site pode funcionar como vitrine institucional e canal de contato com os dados atuais. O montador comercial permanece intencionalmente indisponível porque ainda não foram fornecidos cardápio, preços nem modalidades de atendimento confirmadas. O painel `/admin` continua sendo uma demonstração sem autenticação e não deve ser tratado como ferramenta operacional.

## Critérios de classificação

- **Removido:** código ou conteúdo deixou de existir no fluxo público.
- **Oculto:** estrutura permanece preparada, mas não renderiza sem dado confirmado.
- **Substituído:** comportamento demonstrativo foi trocado por dado real ou estado honesto.
- **Mantido interno:** conteúdo sintético permanece somente para desenvolvimento/teste e não pode alimentar a vitrine.

## Removido

| Ocorrência ou área | Evidência atual |
|---|---|
| Cardápio público mockado, preços provisórios e taxa fixa de entrega | `src/features/order/data/mock-menu.ts` foi removido. A fonte pública agora é `src/features/order/data/menu.ts`. |
| Delay artificial, número `CHF-*` gerado por `Date.now()` e linguagem de pedido processado | Não existem mais no domínio público de pedido. |
| Confirmação falsa após checkout | A rota `/pedido/confirmado` e o componente de confirmação foram removidos. |
| Persistência do pedido e de dados pessoais no navegador | `src/features/order/lib/order-storage.ts` foi removido; não há `localStorage`/`sessionStorage` no pedido público. |
| Etapa de pagamento e métodos inventados | PIX, dinheiro, cartão e troco deixaram de fazer parte do modelo/fluxo desta versão. |
| Prazo de preparo, endereço “a definir” e modalidades apresentadas sem configuração | Não aparecem mais no pedido público. |
| Personalizações e ingredientes específicos inventados no componente | A personalização agora é derivada dos grupos e ingredientes realmente cadastrados no produto. |
| Produtos fictícios e alegações comerciais sem prova na home | Destaques vêm de `menuProducts`; benefícios/diferenciais demonstrativos foram removidos da composição pública. |

## Oculto

| Ocorrência ou área | Comportamento implementado |
|---|---|
| Produtos, variantes e preços | `menuProducts` está vazio. Home, cardápio e pedido não exibem itens inventados. |
| Retirada e delivery | Ambas as flags estão desativadas em `fulfillmentConfig`; nenhuma modalidade é presumida. |
| Taxa/região de entrega e pedido mínimo | Não são exibidos enquanto não houver configuração real. |
| Promoções e avaliações | Permanecem `null`/vazias em `src/data/site.ts` e suas seções retornam `null`. |
| Horários e Instagram | Permanecem `null`; os blocos e links correspondentes não são renderizados. |
| Fotografias de produtos | Nenhuma foto genérica é apresentada como imagem real. Imagens só aparecem quando configuradas no produto. |
| Admin na vitrine | Não há link para `/admin` em header, footer ou páginas públicas. Isso não impede acesso direto à URL. |

## Substituído

| Área anterior | Implementação atual |
|---|---|
| Dados institucionais ausentes | Nome, telefone, WhatsApp, endereço e Google Maps confirmados ficam centralizados em `src/data/site.ts`. |
| Múltiplas fontes de cardápio | `src/features/order/data/menu.ts` é a fonte única para home, `/cardapio` e `/pedido`. |
| Checkout simulado | Estado React efêmero → cálculo/validação → mensagem estruturada → link explícito `wa.me`. |
| “Pedido recebido” | Texto informa que nada é enviado automaticamente e que disponibilidade/valor dependem da Chefia. |
| Reserva “em desenvolvimento” | Formulário monta uma solicitação estruturada no WhatsApp sem confirmar disponibilidade. |
| Conteúdo provisório da home/Sobre | Copy factual baseada no nome, categorias, cidade e canais confirmados. |
| Páginas legais “em preparação” | `/privacidade` e `/termos` explicam o escopo local e a continuidade do tratamento no WhatsApp/Meta. |
| SEO genérico | Metadata, canonical condicionado, sitemap, robots e JSON-LD usam somente dados confirmados. |

## Mantido interno

### Painel administrativo demonstrativo

- `src/app/admin`, `src/components/admin` e `src/features/admin` continuam alimentados por `mock-data.ts` e `mock-repositories.ts`.
- Operações de pedidos, reservas, cozinha, entregas, estoque, pagamentos, relatórios, funcionários e configurações alteram somente estado local ou exibem dados de demonstração.
- Badges e avisos identificam o modo demonstrativo.
- O `localStorage` do admin guarda apenas unidade selecionada e estado da sidebar; não autentica usuário nem persiste operação.
- Os contratos de repositório são mantidos como ponto de extensão futura, mas a implementação ativa é `mockAdminRepository`.

### Fixtures e artefatos de teste

- `tests/unit/fixtures.ts` contém produto, cliente, endereço, taxa e valores deliberadamente sintéticos.
- Essas fixtures são importadas somente por testes unitários e não por arquivos em `src/`.
- Os valores de teste nunca devem ser copiados para `menu.ts` nem usados em screenshots ou conteúdo comercial como se fossem reais.
- Os E2E atuais usam a fonte pública vazia e verificam o estado honesto, WhatsApp, contato, páginas legais e ausência de confirmação falsa.
- `e2e/__screenshots__` contém baselines de regressão visual, não assets da marca nem fotografias de produto.
- `.agents/skills` e `.agents/tasks` pertencem ao harness de desenvolvimento, não ao bundle de conteúdo da vitrine.

## Admin: limite de segurança

O admin possui metadata `noindex` em `src/app/admin/layout.tsx` e `/admin` está em `disallow` no `robots.txt`. Nenhuma dessas medidas é autenticação.

Consequências atuais:

- qualquer pessoa que conheça a URL pode abrir `/admin`;
- não há sessão, login, RBAC server-side ou middleware de proteção;
- os dados são fictícios, mas a interface não pode ser divulgada como operação real;
- antes de conectar dados ou usuários reais, autenticação e autorização no servidor são bloqueadores obrigatórios.

Se a demonstração não puder permanecer acessível no deploy público, o bloqueio deve ser feito na plataforma/roteamento ou a árvore administrativa deve ser excluída daquele ambiente. `noindex` não substitui essa decisão.

## Dados reais ainda pendentes

- produtos, descrições, preços e variantes;
- adicionais, personalizações e ingredientes removíveis permitidos;
- fotografias oficiais;
- confirmação de retirada e/ou delivery;
- taxa, região de entrega e pedido mínimo;
- horários de funcionamento e exceções;
- formas de pagamento aceitas no atendimento;
- Instagram;
- história institucional aprovada.

Enquanto esses dados faltarem, a publicação correta é o estado vazio atual. A jornada E2E completa de selecionar/personalizar um produto real também depende desse cadastro; funções de cálculo, validação e WhatsApp são cobertas com fixtures sintéticas isoladas.

## Pendências antes do go-live

1. Configurar `NEXT_PUBLIC_SITE_URL` com domínio HTTPS final; sem isso, o sitemap usa `localhost` como fallback de desenvolvimento.
2. Atualizar assertions e baselines visuais somente quando a mudança de UI for intencional, revisando os diffs.
3. Validar WhatsApp, Google Maps, canonical, `/robots.txt` e `/sitemap.xml` no domínio publicado.
4. Fazer teste manual em dispositivo real, teclado e zoom, além das larguras automatizadas de 375, 390, 768, 1024 e 1440 px.
5. Definir se `/admin` ficará acessível como demonstração ou será bloqueado no ambiente público.
6. Revisar o texto inicial de privacidade/termos com o responsável pelo negócio antes da publicação definitiva.
7. Definir monitoramento de erros e disponibilidade para o ambiente de produção.

## Evidência de verificação

Na auditoria de 9 de agosto de 2026, a instalação limpa com `npm ci` foi concluída e o pipeline `npm run verify` passou com lint, TypeScript, testes unitários, Playwright e build de produção. `npm audit` e `npm audit --omit=dev` retornaram zero vulnerabilidades. O resultado deve ser repetido sempre que código, dependências ou baselines forem alterados.

## Condição de prontidão

Com `menuProducts` vazio, a aplicação está pronta apenas para a função institucional, localização, contato e solicitações de reserva pelo WhatsApp. Ela não deve ser apresentada como canal completo de pedidos até que cardápio e modalidades reais sejam configurados e o pipeline final esteja integralmente verde.
