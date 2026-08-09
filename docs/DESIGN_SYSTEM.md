# Design system

O sistema visual existente é preservado. A fonte de verdade atual é `src/app/globals.css`, complementada por utilitários Tailwind CSS 4.

## Arquitetura de tokens

### Primitivos de marca

- Preto: `--brand-black` (`#090909`) e superfícies `--brand-black-soft`/`--brand-surface`.
- Amarelo: `--brand-yellow` (`#ffb800`), hover, soft e muted.
- Branco/creme: `--brand-white`, `--brand-cream`.
- Texto/bordas: `--brand-text`, `--brand-text-dark`, `--brand-muted*`, `--brand-border*`.

### Tokens semânticos

- Fundos: `--background`, `--surface`, `--surface-muted`, `--surface-dark`.
- Conteúdo: `--foreground`, `--muted-foreground`.
- Ação: `--primary`, `--primary-hover`, `--primary-foreground`, `--secondary*`.
- Feedback: `--success`, `--warning`, `--danger`, `--info` e superfícies associadas.
- Interação: `--focus-ring`, `--border`, `--border-strong`.

O bloco `@theme inline` expõe esses tokens como cores/fontes Tailwind. Componentes devem preferir aliases semânticos a valores hexadecimais.

## Tipografia

- Corpo/UI: Inter, via `--font-inter`.
- Display/títulos: Barlow Condensed 800, via `--font-barlow`/`--font-display`.
- Títulos editoriais usam caixa alta, peso forte e `clamp()` responsivo.
- Texto corrido deve manter leitura confortável, em geral entre 1.5 e 1.75 de line-height.

## Espaçamento e containers

- Base prática: múltiplos de `0.25rem` usados pelos utilitários Tailwind.
- Container público: `--container-width: 76rem` e `.container-site` com gutters responsivos.
- Seções: `.section-space` usa `clamp(4rem, 7vw, 6.5rem)`.
- Em mobile, o gutter mínimo é `0.625rem` por lado; componentes internos usam pelo menos `1rem` quando necessário.

## Raios e sombras

- `--radius-sm`: `0.5rem`.
- `--radius-md`: `0.75rem`.
- `--radius-lg`: `1rem`.
- `--radius-xl`: `1.5rem`.
- Sombras `sm`, `md` e `lg` devem indicar elevação, não decoração indiscriminada.

## Botões

- Base `.btn`, mínimo de 48 px; `.btn-sm` visual de 40 px fica restrito a interfaces densas como o admin e deve preservar área interativa efetiva de ao menos 44 × 44 px quando usado por toque.
- Variantes: primary, secondary/outline, dark, light, danger e ghost.
- Em telas abaixo de 640 px, botões públicos ocupam a largura disponível por padrão.
- Estados obrigatórios: default, hover, focus-visible e disabled/aria-disabled.

## Cards

- `.card`: superfície, borda semântica, `radius-lg` e sombra discreta.
- `.card-dark`: conteúdo editorial em superfície escura.
- `.card-interactive`: feedback de hover sem esconder o estado de foco.

## Formulários

- Controles usam `.field-control`, altura mínima de 48 px, borda forte e foco visível.
- Todo input deve ter label programático; grupos relacionados usam `fieldset`/`legend` quando adequado.
- Campos obrigatórios usam `required` e erros associados com `aria-invalid`/`aria-describedby`.
- Erros dinâmicos devem usar região anunciável (`role="alert"` ou `aria-live`).

## Breakpoints

Tailwind mobile-first:

- base: 375/390 px;
- `sm`: 640 px;
- `md`: 768 px;
- `lg`: 1024 px;
- `xl`: 1280 px;
- validação adicional: 1440 px.

Usar base mobile e adicionar complexidade em `sm`, `md` e `lg`; evitar cadeias de breakpoints desnecessárias.

## Acessibilidade

- WCAG AA: contraste de 4.5:1 para texto normal e 3:1 para texto grande/controles.
- Manter skip link e `main#main-content`.
- `:focus-visible` nunca deve ser removido sem substituto equivalente.
- Navegação, menus e modais devem funcionar por teclado e devolver foco ao acionador.
- Alvos de toque devem ter ao menos 44 × 44 px.
- Manter `prefers-reduced-motion` global.
- Links externos informam nova aba para leitores de tela.
- Não usar apenas cor para comunicar estado.

## Assets

- Fotografias reais devem usar `next/image`, dimensões/sizes adequados e lazy loading fora da dobra.
- Placeholders podem existir apenas como estrutura neutra interna, nunca rotulados como fotografia real da Chefia.
- `public/og.png` é o asset social atual; qualquer substituição precisa manter proporção e acessibilidade descritiva.
