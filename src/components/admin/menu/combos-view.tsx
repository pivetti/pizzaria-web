"use client";

import { useRef, useState } from "react";
import type { Combo, Product, StoreUnit } from "@/features/admin/types";
import { formatCurrency, formatDate } from "@/features/admin/utils/format";
import { AdminInput, AdminTextarea, AdminToggle } from "@/components/admin/forms/admin-fields";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/admin-data-table";
import { Button } from "@/components/admin/ui/button";
import { Modal } from "@/components/admin/ui/modal";
import { StatusBadge } from "@/components/admin/ui/status-badge";

type ComboDraft = {
  name: string;
  slug: string;
  description: string;
  price: string;
  active: boolean;
  startsAt: string;
  endsAt: string;
  productIds: string[];
};

const emptyDraft: ComboDraft = { name: "", slug: "", description: "", price: "", active: true, startsAt: "", endsAt: "", productIds: [] };

function toLocalDateTime(value?: string) {
  return value ? value.slice(0, 16) : "";
}

export function CombosView({ initialCombos, products, units }: { readonly initialCombos: readonly Combo[]; readonly products: readonly Product[]; readonly units: readonly StoreUnit[] }) {
  const [combos, setCombos] = useState<Combo[]>(() => [...initialCombos]);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<ComboDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sequence = useRef(1);

  function openNew() {
    setEditingId("new");
    setDraft(emptyDraft);
    setError("");
  }

  function openEdit(combo: Combo) {
    setEditingId(combo.id);
    setDraft({ name: combo.name, slug: combo.slug, description: combo.description, price: String(combo.price), active: combo.active, startsAt: toLocalDateTime(combo.startsAt), endsAt: toLocalDateTime(combo.endsAt), productIds: combo.items.map((item) => item.productId) });
    setError("");
  }

  function saveCombo() {
    if (!draft.name.trim() || !draft.slug.trim() || !draft.description.trim() || Number(draft.price) <= 0 || !draft.productIds.length) {
      setError("Informe nome, slug, descrição, preço maior que zero e ao menos um produto.");
      return;
    }
    if (draft.startsAt && draft.endsAt && draft.endsAt <= draft.startsAt) {
      setError("O fim da campanha deve ocorrer depois do início.");
      return;
    }
    const existing = editingId !== "new" ? combos.find((combo) => combo.id === editingId) : undefined;
    const id = existing?.id ?? `local-combo-${sequence.current++}`;
    const combo: Combo = {
      id,
      name: draft.name.trim(),
      slug: slugify(draft.slug),
      description: draft.description.trim(),
      price: Number(draft.price),
      active: draft.active,
      startsAt: draft.startsAt ? new Date(draft.startsAt).toISOString() : undefined,
      endsAt: draft.endsAt ? new Date(draft.endsAt).toISOString() : undefined,
      items: draft.productIds.flatMap((productId, index) => {
        const product = products.find((item) => item.id === productId);
        return product ? [{ id: `${id}-item-${index + 1}`, productId: product.id, productName: product.name, quantity: 1, allowedOptionGroupIds: product.optionGroups.map((group) => group.id) }] : [];
      }),
      availability: existing?.availability ?? units.map((unit) => ({ unitId: unit.id, available: true })),
      updatedAt: new Date().toISOString(),
    };
    setCombos((current) => existing ? current.map((item) => item.id === existing.id ? combo : item) : [combo, ...current]);
    setNotice(`${combo.name} foi ${existing ? "atualizado" : "criado"} apenas no estado local.`);
    setEditingId(null);
  }

  function duplicateCombo(combo: Combo) {
    const localSequence = sequence.current++;
    const id = `local-combo-copy-${localSequence}`;
    const copy: Combo = { ...combo, id, name: `${combo.name} (cópia)`, slug: `${combo.slug}-copia-${localSequence}`, active: false, items: combo.items.map((item, index) => ({ ...item, id: `${id}-item-${index + 1}` })), updatedAt: new Date().toISOString() };
    setCombos((current) => [copy, ...current]);
    setNotice(`${combo.name} foi duplicado localmente como inativo.`);
  }

  const columns: AdminColumn<Combo>[] = [
    { key: "name", header: "Combo", cell: (combo) => <div><strong className="block text-admin-text">{combo.name}</strong><small className="text-admin-muted">/{combo.slug}</small></div>, sortValue: (combo) => combo.name },
    { key: "items", header: "Itens", cell: (combo) => <ul className="min-w-[12rem] text-sm text-admin-muted">{combo.items.map((item) => <li key={item.id}>{item.quantity}× {item.productName}</li>)}</ul>, sortValue: (combo) => combo.items.length },
    { key: "price", header: "Preço", cell: (combo) => <strong>{formatCurrency(combo.price)}</strong>, sortValue: (combo) => combo.price },
    { key: "period", header: "Período", cell: (combo) => combo.startsAt || combo.endsAt ? <span className="text-sm text-admin-muted">{combo.startsAt ? formatDate(combo.startsAt) : "Agora"} – {combo.endsAt ? formatDate(combo.endsAt) : "Sem fim"}</span> : "Contínuo" },
    { key: "status", header: "Status", cell: (combo) => <StatusBadge tone={combo.active ? "primary" : "neutral"}>{combo.active ? "Ativo" : "Inativo"}</StatusBadge>, sortValue: (combo) => combo.active ? 1 : 0 },
    { key: "actions", header: "Ações", className: "min-w-[14rem]", cell: (combo) => <div className="flex flex-wrap gap-2"><Button onClick={() => openEdit(combo)} size="sm">Editar</Button><Button onClick={() => { setCombos((current) => current.map((item) => item.id === combo.id ? { ...item, active: !item.active } : item)); setNotice(`${combo.name} foi ${combo.active ? "desativado" : "ativado"} localmente.`); }} size="sm" variant="ghost">{combo.active ? "Desativar" : "Ativar"}</Button><Button onClick={() => duplicateCombo(combo)} size="sm" variant="ghost">Duplicar</Button></div> },
  ];

  return (
    <AdminPage
      eyebrow="Cardápio"
      title="Combos"
      description="Combine produtos com preço promocional, período de vigência e disponibilidade por unidade."
      actions={<Button onClick={openNew} variant="primary">Novo combo</Button>}
      metrics={[
        { label: "Combos", value: String(combos.length) },
        { label: "Ativos", value: String(combos.filter((combo) => combo.active).length), tone: "primary" },
        { label: "Inativos", value: String(combos.filter((combo) => !combo.active).length) },
        { label: "Produtos combinados", value: String(new Set(combos.flatMap((combo) => combo.items.map((item) => item.productId))).size) },
      ]}
    >
      <DemoDataNotice />
      {notice && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{notice}</div>}
      <AdminDataTable caption="Combos do cardápio" columns={columns} emptyTitle="Nenhum combo cadastrado" rows={combos} searchPlaceholder="Buscar combo ou produto" searchText={(combo) => `${combo.name} ${combo.slug} ${combo.items.map((item) => item.productName).join(" ")}`} />

      <Modal
        footer={<><Button onClick={() => setEditingId(null)}>Cancelar</Button><Button onClick={saveCombo} variant="primary">Validar combo</Button></>}
        onClose={() => setEditingId(null)}
        open={editingId !== null}
        size="lg"
        title={editingId === "new" ? "Novo combo" : "Editar combo"}
      >
        <div className="space-y-5">
          {error && <p className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger" role="alert">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput label="Nome" onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value, slug: editingId === "new" ? slugify(event.target.value) : current.slug }))} required value={draft.name} />
            <AdminInput label="Slug" onChange={(event) => setDraft((current) => ({ ...current, slug: slugify(event.target.value) }))} required value={draft.slug} />
            <div className="sm:col-span-2"><AdminTextarea label="Descrição" onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} required value={draft.description} /></div>
            <AdminInput label="Preço do combo (R$)" min="0" onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))} required step="0.01" type="number" value={draft.price} />
            <AdminToggle checked={draft.active} label="Combo ativo" onChange={(active) => setDraft((current) => ({ ...current, active }))} />
            <AdminInput label="Início (opcional)" onChange={(event) => setDraft((current) => ({ ...current, startsAt: event.target.value }))} type="datetime-local" value={draft.startsAt} />
            <AdminInput label="Fim (opcional)" onChange={(event) => setDraft((current) => ({ ...current, endsAt: event.target.value }))} type="datetime-local" value={draft.endsAt} />
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-admin-text">Produtos do combo</legend>
            <div className="grid max-h-64 gap-2 overflow-y-auto rounded-lg border border-admin-border p-3 sm:grid-cols-2">
              {products.filter((product) => product.active).map((product) => <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg bg-admin-surface-muted px-3 py-2" key={product.id}><input checked={draft.productIds.includes(product.id)} className="h-4 w-4 accent-primary" onChange={(event) => setDraft((current) => ({ ...current, productIds: event.target.checked ? [...current.productIds, product.id] : current.productIds.filter((id) => id !== product.id) }))} type="checkbox" /><span><strong className="block text-sm">{product.name}</strong><small className="text-admin-muted">{formatCurrency(Math.min(...product.variants.map((variant) => variant.price)))}</small></span></label>)}
            </div>
          </fieldset>
        </div>
      </Modal>
    </AdminPage>
  );
}

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
