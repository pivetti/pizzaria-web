"use client";

import { useMemo, useRef, useState } from "react";
import type { Category, Product, ProductType } from "@/features/admin/types";
import { formatCurrency, getStatusLabel, PRODUCT_TYPE_LABELS } from "@/features/admin/utils/format";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/admin-data-table";
import { Button } from "@/components/admin/ui/button";
import { ConfirmDialog } from "@/components/admin/ui/modal";
import { StatusBadge } from "@/components/admin/ui/status-badge";

const productTypes = Object.keys(PRODUCT_TYPE_LABELS) as ProductType[];

export function ProductsView({ initialProducts, categories }: { readonly initialProducts: readonly Product[]; readonly categories: readonly Category[] }) {
  const [products, setProducts] = useState<Product[]>(() => [...initialProducts]);
  const [categoryId, setCategoryId] = useState("all");
  const [type, setType] = useState<ProductType | "all">("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive" | "featured">("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null);
  const [notice, setNotice] = useState("");
  const duplicateSequence = useRef(1);
  const categoryNames = useMemo(() => new Map(categories.map((category) => [category.id, category.name])), [categories]);
  const visibleProducts = useMemo(() => products.filter((product) => {
    if (categoryId !== "all" && product.categoryId !== categoryId) return false;
    if (type !== "all" && product.type !== type) return false;
    if (status === "active" && !product.active) return false;
    if (status === "inactive" && product.active) return false;
    if (status === "featured" && !product.featured) return false;
    return true;
  }), [categoryId, products, status, type]);

  function patchProduct(id: string, patch: Partial<Pick<Product, "active" | "featured">>, message: string) {
    setProducts((current) => current.map((product) => product.id === id ? { ...product, ...patch } : product));
    setNotice(message);
  }

  function duplicateProduct(product: Product) {
    const sequence = duplicateSequence.current++;
    const id = `local-copy-${sequence}-${product.id}`;
    const copy: Product = {
      ...product,
      id,
      name: `${product.name} (cópia)`,
      slug: `${product.slug}-copia-${sequence}`,
      active: false,
      featured: false,
      variants: product.variants.map((variant, index) => ({ ...variant, id: `${id}-variant-${index + 1}`, sku: `${variant.sku}-C${sequence}` })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProducts((current) => [copy, ...current]);
    setNotice(`${product.name} foi duplicado localmente como rascunho inativo.`);
  }

  function patchSelection(active: boolean) {
    setProducts((current) => current.map((product) => selectedIds.includes(product.id) ? { ...product, active } : product));
    setNotice(`${selectedIds.length} ${selectedIds.length === 1 ? "produto atualizado" : "produtos atualizados"} apenas nesta visualização.`);
  }

  const columns: AdminColumn<Product>[] = [
    {
      key: "product",
      header: "Produto",
      cell: (product) => <div className="min-w-[12rem]"><strong className="block text-admin-text">{product.name}</strong><span className="text-xs text-admin-muted">/{product.slug}</span></div>,
      sortValue: (product) => product.name,
    },
    { key: "category", header: "Categoria", cell: (product) => categoryNames.get(product.categoryId) ?? "Sem categoria", sortValue: (product) => categoryNames.get(product.categoryId) ?? "" },
    { key: "type", header: "Tipo", cell: (product) => getStatusLabel(PRODUCT_TYPE_LABELS, product.type), sortValue: (product) => product.type },
    { key: "price", header: "A partir de", cell: (product) => formatCurrency(Math.min(...product.variants.map((variant) => variant.price))), sortValue: (product) => Math.min(...product.variants.map((variant) => variant.price)) },
    { key: "variants", header: "Variações", cell: (product) => String(product.variants.length), sortValue: (product) => product.variants.length },
    {
      key: "status",
      header: "Status",
      cell: (product) => <div className="flex flex-wrap gap-1"><StatusBadge tone={product.active ? "primary" : "neutral"}>{product.active ? "Ativo" : "Inativo"}</StatusBadge>{product.featured && <StatusBadge tone="primary">Destaque</StatusBadge>}</div>,
      sortValue: (product) => product.active ? 1 : 0,
    },
    {
      key: "actions",
      header: "Ações",
      className: "min-w-[20rem]",
      cell: (product) => <div className="flex flex-wrap gap-1.5">
        {product.id.startsWith("local-copy-") ? <Button ariaLabel="A cópia local ainda não possui rota persistida" disabled size="sm">Editar</Button> : <Button href={`/admin/cardapio/produtos/${product.id}`} size="sm">Editar</Button>}
        <Button onClick={() => patchProduct(product.id, { active: !product.active }, `${product.name} foi ${product.active ? "desativado" : "ativado"} localmente.`)} size="sm" variant="ghost">{product.active ? "Desativar" : "Ativar"}</Button>
        <Button onClick={() => patchProduct(product.id, { featured: !product.featured }, `${product.name} ${product.featured ? "saiu dos destaques" : "foi destacado"} localmente.`)} size="sm" variant="ghost">{product.featured ? "Remover destaque" : "Destacar"}</Button>
        <Button onClick={() => duplicateProduct(product)} size="sm" variant="ghost">Duplicar</Button>
        <Button onClick={() => setArchiveTarget(product)} size="sm" variant="ghost">Excluir</Button>
      </div>,
    },
  ];

  const toolbar = <>
    <label><span className="sr-only">Filtrar por categoria</span><select className="min-h-10 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm" onChange={(event) => setCategoryId(event.target.value)} value={categoryId}><option value="all">Todas as categorias</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
    <label><span className="sr-only">Filtrar por tipo</span><select className="min-h-10 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm" onChange={(event) => setType(event.target.value as ProductType | "all")} value={type}><option value="all">Todos os tipos</option>{productTypes.map((value) => <option key={value} value={value}>{getStatusLabel(PRODUCT_TYPE_LABELS, value)}</option>)}</select></label>
    <label><span className="sr-only">Filtrar por status</span><select className="min-h-10 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm" onChange={(event) => setStatus(event.target.value as typeof status)} value={status}><option value="all">Todos os status</option><option value="active">Ativos</option><option value="inactive">Inativos</option><option value="featured">Em destaque</option></select></label>
    {selectedIds.length > 0 && <><Button onClick={() => patchSelection(true)} size="sm">Ativar seleção</Button><Button onClick={() => patchSelection(false)} size="sm">Desativar seleção</Button></>}
  </>;

  return (
    <AdminPage
      eyebrow="Cardápio"
      title="Produtos"
      description="Busque, filtre e organize os itens exibidos no cardápio. Alterações feitas aqui permanecem somente no estado local."
      actions={<Button href="/admin/cardapio/produtos/novo" variant="primary">Novo produto</Button>}
      metrics={[
        { label: "Total", value: String(products.length), detail: "Produtos demonstrativos" },
        { label: "Ativos", value: String(products.filter((product) => product.active).length), tone: "primary" },
        { label: "Destaques", value: String(products.filter((product) => product.featured).length) },
        { label: "Indisponíveis", value: String(products.filter((product) => product.availability.some((availability) => !availability.available)).length), tone: "warning" },
      ]}
    >
      <DemoDataNotice />
      {notice && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{notice}</div>}
      <AdminDataTable
        caption="Produtos do cardápio"
        columns={columns}
        emptyDescription="Tente remover um dos filtros aplicados."
        emptyTitle="Nenhum produto encontrado"
        onSelectionChange={setSelectedIds}
        pageSize={8}
        renderMobile={(product) => <div className="space-y-3"><div><strong className="text-base text-admin-text">{product.name}</strong><p className="text-xs text-admin-muted">{categoryNames.get(product.categoryId)} · {getStatusLabel(PRODUCT_TYPE_LABELS, product.type)}</p></div><div className="flex items-center justify-between"><span className="font-semibold">{formatCurrency(Math.min(...product.variants.map((variant) => variant.price)))}</span><StatusBadge tone={product.active ? "primary" : "neutral"}>{product.active ? "Ativo" : "Inativo"}</StatusBadge></div><div className="flex flex-wrap gap-2">{product.id.startsWith("local-copy-") ? <Button ariaLabel="A cópia local ainda não possui rota persistida" disabled size="sm">Editar</Button> : <Button href={`/admin/cardapio/produtos/${product.id}`} size="sm">Editar</Button>}<Button onClick={() => duplicateProduct(product)} size="sm">Duplicar</Button><Button onClick={() => setArchiveTarget(product)} size="sm" variant="ghost">Excluir</Button></div></div>}
        rows={visibleProducts}
        searchPlaceholder="Buscar por nome, slug, SKU ou descrição"
        searchText={(product) => [product.name, product.slug, product.description, ...product.variants.map((variant) => variant.sku)].join(" ")}
        selectable
        toolbar={toolbar}
      />
      <ConfirmDialog
        confirmLabel="Excluir logicamente"
        description={archiveTarget ? `${archiveTarget.name} será marcado como inativo apenas nesta visualização. O registro demonstrativo original não será removido.` : ""}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (!archiveTarget) return;
          patchProduct(archiveTarget.id, { active: false, featured: false }, `${archiveTarget.name} foi excluído logicamente nesta visualização.`);
          setArchiveTarget(null);
        }}
        open={Boolean(archiveTarget)}
        title="Excluir produto?"
      />
    </AdminPage>
  );
}
