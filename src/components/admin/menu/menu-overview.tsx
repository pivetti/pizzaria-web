import type { Category, Combo, OptionGroup, Product, StoreUnit } from "@/features/admin/types";
import { formatCurrency } from "@/features/admin/utils/format";
import { AdminPage, AdminSection, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { Button } from "@/components/admin/ui/button";
import { StatusBadge } from "@/components/admin/ui/status-badge";

export function MenuOverview({ products, categories, optionGroups, combos, units }: {
  readonly products: readonly Product[];
  readonly categories: readonly Category[];
  readonly optionGroups: readonly OptionGroup[];
  readonly combos: readonly Combo[];
  readonly units: readonly StoreUnit[];
}) {
  const activeProducts = products.filter((product) => product.active).length;
  const unavailableProducts = products.filter((product) => product.availability.some((availability) => !availability.available)).length;
  const activeCombos = combos.filter((combo) => combo.active).length;
  const optionCount = optionGroups.reduce((total, group) => total + group.options.length, 0);
  const averageBasePrice = products.length
    ? products.reduce((sum, product) => sum + (product.variants.find((variant) => variant.active)?.price ?? 0), 0) / products.length
    : 0;

  const areas = [
    { href: "/admin/cardapio/produtos", title: "Produtos", description: "Cadastre itens, variações, sabores e preços.", count: `${products.length} itens` },
    { href: "/admin/cardapio/categorias", title: "Categorias", description: "Organize a ordem de exibição do cardápio.", count: `${categories.length} categorias` },
    { href: "/admin/cardapio/opcoes", title: "Grupos e opções", description: "Gerencie bordas, adicionais e escolhas.", count: `${optionGroups.length} grupos · ${optionCount} opções` },
    { href: "/admin/cardapio/combos", title: "Combos", description: "Combine produtos com preço e período próprios.", count: `${activeCombos} ativos` },
    { href: "/admin/cardapio/disponibilidade", title: "Disponibilidade", description: "Pause itens por unidade e programe o retorno.", count: `${unavailableProducts} com atenção` },
  ] as const;

  return (
    <AdminPage
      eyebrow="Gestão"
      title="Cardápio"
      description="Controle produtos, categorias, personalizações, combos e disponibilidade por unidade. Os dados desta etapa são demonstrativos."
      actions={<Button href="/admin/cardapio/produtos/novo" variant="primary">Novo produto</Button>}
      metrics={[
        { label: "Produtos ativos", value: String(activeProducts), detail: `${products.length - activeProducts} inativos`, tone: "primary" },
        { label: "Categorias ativas", value: String(categories.filter((category) => category.active).length), detail: `${categories.length} cadastradas` },
        { label: "Indisponíveis", value: String(unavailableProducts), detail: `Em ${units.length} unidades`, tone: unavailableProducts ? "warning" : "success" },
        { label: "Preço base médio", value: formatCurrency(averageBasePrice), detail: "Referência demonstrativa" },
      ]}
    >
      <DemoDataNotice>Esta central usa o repositório demonstrativo. Ações nas telas interativas alteram apenas o estado local e não publicam o cardápio real.</DemoDataNotice>

      <section aria-label="Áreas do cardápio" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {areas.map((area) => (
          <article className="rounded-xl border border-admin-border bg-admin-surface p-5" key={area.href}>
            <div className="flex items-start justify-between gap-3"><h2 className="text-base font-semibold text-admin-text">{area.title}</h2><StatusBadge tone="neutral">{area.count}</StatusBadge></div>
            <p className="mt-2 min-h-12 text-sm leading-6 text-admin-muted">{area.description}</p>
            <Button className="mt-4" href={area.href} size="sm">Gerenciar</Button>
          </article>
        ))}
      </section>

      <AdminSection title="Categorias em exibição" description="Ordem atual do cardápio demonstrativo." actions={<Button href="/admin/cardapio/categorias" size="sm">Editar categorias</Button>}>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...categories].sort((left, right) => left.order - right.order).map((category) => (
            <li className="flex items-center gap-3 rounded-lg border border-admin-border bg-admin-surface-muted p-3" key={category.id}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-warning/10 text-sm font-bold text-warning">{category.order}</span>
              <span className="min-w-0 flex-1"><strong className="block truncate text-sm text-admin-text">{category.name}</strong><small className="text-admin-muted">/{category.slug}</small></span>
              <StatusBadge tone={category.active ? "primary" : "neutral"}>{category.active ? "Ativa" : "Inativa"}</StatusBadge>
            </li>
          ))}
        </ol>
      </AdminSection>
    </AdminPage>
  );
}
