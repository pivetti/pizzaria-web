"use client";

import { useRef, useState } from "react";
import type { Category, Product } from "@/features/admin/types";
import { formatDate } from "@/features/admin/utils/format";
import { AdminInput, AdminTextarea, AdminToggle } from "@/components/admin/forms/admin-fields";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/admin-data-table";
import { Button } from "@/components/admin/ui/button";
import { Modal } from "@/components/admin/ui/modal";
import { StatusBadge } from "@/components/admin/ui/status-badge";

type CategoryDraft = { name: string; slug: string; description: string; order: string; active: boolean };

const emptyDraft: CategoryDraft = { name: "", slug: "", description: "", order: "1", active: true };

export function CategoriesView({ initialCategories, products }: { readonly initialCategories: readonly Category[]; readonly products: readonly Product[] }) {
  const [categories, setCategories] = useState<Category[]>(() => [...initialCategories]);
  const [dialogMode, setDialogMode] = useState<"new" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CategoryDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sequence = useRef(1);
  const productCounts = new Map(categories.map((category) => [category.id, products.filter((product) => product.categoryId === category.id).length]));

  function openNew() {
    setDialogMode("new");
    setEditingId(null);
    setDraft({ ...emptyDraft, order: String(categories.length + 1) });
    setError("");
  }

  function openEdit(category: Category) {
    setDialogMode("edit");
    setEditingId(category.id);
    setDraft({ name: category.name, slug: category.slug, description: category.description ?? "", order: String(category.order), active: category.active });
    setError("");
  }

  function saveCategory() {
    if (!draft.name.trim() || !draft.slug.trim() || Number(draft.order) < 1) {
      setError("Informe nome, slug e uma ordem maior que zero.");
      return;
    }
    const now = new Date().toISOString();
    if (dialogMode === "new") {
      const newCategory: Category = { id: `local-category-${sequence.current++}`, name: draft.name.trim(), slug: slugify(draft.slug), description: draft.description.trim() || undefined, active: draft.active, order: Number(draft.order), updatedAt: now };
      setCategories((current) => [...current, newCategory]);
      setNotice(`${newCategory.name} foi adicionada somente ao estado local.`);
    } else if (editingId) {
      setCategories((current) => current.map((category) => category.id === editingId ? { ...category, name: draft.name.trim(), slug: slugify(draft.slug), description: draft.description.trim() || undefined, active: draft.active, order: Number(draft.order), updatedAt: now } : category));
      setNotice(`${draft.name} foi atualizada somente ao estado local.`);
    }
    setDialogMode(null);
  }

  const columns: AdminColumn<Category>[] = [
    { key: "order", header: "Ordem", cell: (category) => <span className="grid h-8 w-8 place-items-center rounded-lg bg-admin-surface-muted font-semibold">{category.order}</span>, sortValue: (category) => category.order },
    { key: "name", header: "Categoria", cell: (category) => <div><strong className="block text-admin-text">{category.name}</strong><small className="text-admin-muted">/{category.slug}</small></div>, sortValue: (category) => category.name },
    { key: "description", header: "Descrição", cell: (category) => <span className="block max-w-sm text-admin-muted">{category.description ?? "Sem descrição"}</span> },
    { key: "products", header: "Produtos", cell: (category) => String(productCounts.get(category.id) ?? 0), sortValue: (category) => productCounts.get(category.id) ?? 0 },
    { key: "updated", header: "Atualizada", cell: (category) => formatDate(category.updatedAt), sortValue: (category) => category.updatedAt },
    { key: "status", header: "Status", cell: (category) => <StatusBadge tone={category.active ? "primary" : "neutral"}>{category.active ? "Ativa" : "Inativa"}</StatusBadge>, sortValue: (category) => category.active ? 1 : 0 },
    { key: "actions", header: "Ações", cell: (category) => <div className="flex flex-wrap gap-2"><Button onClick={() => openEdit(category)} size="sm">Editar</Button><Button onClick={() => { setCategories((current) => current.map((item) => item.id === category.id ? { ...item, active: !item.active } : item)); setNotice(`${category.name} foi ${category.active ? "desativada" : "ativada"} localmente.`); }} size="sm" variant="ghost">{category.active ? "Desativar" : "Ativar"}</Button></div> },
  ];

  return (
    <AdminPage
      eyebrow="Cardápio"
      title="Categorias"
      description="Organize os produtos em grupos claros e controle a ordem em que aparecem no cardápio."
      actions={<Button onClick={openNew} variant="primary">Nova categoria</Button>}
      metrics={[
        { label: "Categorias", value: String(categories.length) },
        { label: "Ativas", value: String(categories.filter((category) => category.active).length), tone: "primary" },
        { label: "Inativas", value: String(categories.filter((category) => !category.active).length) },
        { label: "Produtos vinculados", value: String(products.length) },
      ]}
    >
      <DemoDataNotice />
      {notice && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{notice}</div>}
      <AdminDataTable caption="Categorias do cardápio" columns={columns} pageSize={10} rows={[...categories].sort((left, right) => left.order - right.order)} searchPlaceholder="Buscar categoria" searchText={(category) => `${category.name} ${category.slug} ${category.description ?? ""}`} />

      <Modal
        footer={<><Button onClick={() => setDialogMode(null)}>Cancelar</Button><Button onClick={saveCategory} variant="primary">Validar categoria</Button></>}
        onClose={() => setDialogMode(null)}
        open={dialogMode !== null}
        size="sm"
        title={dialogMode === "new" ? "Nova categoria" : "Editar categoria"}
      >
        <div className="space-y-4">
          {error && <p className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger" role="alert">{error}</p>}
          <AdminInput label="Nome" onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value, slug: dialogMode === "new" ? slugify(event.target.value) : current.slug }))} required value={draft.name} />
          <AdminInput label="Slug" onChange={(event) => setDraft((current) => ({ ...current, slug: slugify(event.target.value) }))} required value={draft.slug} />
          <AdminTextarea label="Descrição" onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} value={draft.description} />
          <AdminInput label="Ordem" min="1" onChange={(event) => setDraft((current) => ({ ...current, order: event.target.value }))} required type="number" value={draft.order} />
          <AdminToggle checked={draft.active} label="Categoria ativa" onChange={(active) => setDraft((current) => ({ ...current, active }))} />
        </div>
      </Modal>
    </AdminPage>
  );
}

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
