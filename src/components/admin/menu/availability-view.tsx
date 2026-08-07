"use client";

import { useMemo, useState } from "react";
import type { Product, StoreUnit } from "@/features/admin/types";
import { getStatusLabel, PRODUCT_TYPE_LABELS } from "@/features/admin/utils/format";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { Button } from "@/components/admin/ui/button";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { useAdminUnitFilter } from "@/components/admin/layout/use-admin-unit-filter";

type AvailabilityDraft = { available: boolean; unavailableUntil: string; reason: string };
type AvailabilityFilter = "all" | "available" | "unavailable" | "scheduled";

function availabilityKey(productId: string, unitId: string) {
  return `${productId}::${unitId}`;
}

function createAvailabilityState(products: readonly Product[], units: readonly StoreUnit[]) {
  return Object.fromEntries(products.flatMap((product) => units.map((unit) => {
    const current = product.availability.find((availability) => availability.unitId === unit.id);
    return [availabilityKey(product.id, unit.id), { available: current?.available ?? true, unavailableUntil: current?.unavailableUntil?.slice(0, 16) ?? "", reason: current?.reason ?? "" } satisfies AvailabilityDraft];
  })));
}

export function AvailabilityView({ products, units, initialUnitId }: { readonly products: readonly Product[]; readonly units: readonly StoreUnit[]; readonly initialUnitId?: string }) {
  const { unitId, selectUnit: setUnitId } = useAdminUnitFilter({ initialUnitId, units, allowAll: false });
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AvailabilityFilter>("all");
  const [availability, setAvailability] = useState<Record<string, AvailabilityDraft>>(() => createAvailabilityState(products, units));
  const [dirtyKeys, setDirtyKeys] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const currentUnit = units.find((unit) => unit.id === unitId);
  const normalizedQuery = normalize(query);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const state = availability[availabilityKey(product.id, unitId)];
    if (!state) return false;
    if (normalizedQuery && !normalize(`${product.name} ${product.slug} ${product.variants.map((variant) => variant.sku).join(" ")}`).includes(normalizedQuery)) return false;
    if (filter === "available" && !state.available) return false;
    if (filter === "unavailable" && state.available) return false;
    if (filter === "scheduled" && (state.available || !state.unavailableUntil)) return false;
    return true;
  }), [availability, filter, normalizedQuery, products, unitId]);

  const statesForUnit = products.map((product) => availability[availabilityKey(product.id, unitId)]).filter((state): state is AvailabilityDraft => Boolean(state));
  const availableCount = statesForUnit.filter((state) => state.available).length;
  const scheduledCount = statesForUnit.filter((state) => !state.available && state.unavailableUntil).length;

  function update(productId: string, patch: Partial<AvailabilityDraft>) {
    const key = availabilityKey(productId, unitId);
    setAvailability((current) => ({ ...current, [key]: { ...current[key], ...patch } }));
    setDirtyKeys((current) => current.includes(key) ? current : [...current, key]);
    setNotice("");
  }

  function setAll(available: boolean) {
    const keys = products.map((product) => availabilityKey(product.id, unitId));
    setAvailability((current) => Object.fromEntries(Object.entries(current).map(([key, state]) => keys.includes(key) ? [key, { ...state, available }] : [key, state])));
    setDirtyKeys((current) => Array.from(new Set([...current, ...keys])));
    setNotice("");
  }

  function applyLocalChanges() {
    const count = dirtyKeys.length;
    setDirtyKeys([]);
    setNotice(`${count} ${count === 1 ? "alteração validada" : "alterações validadas"} localmente para ${currentUnit?.name ?? "a unidade selecionada"}. Nada foi persistido.`);
  }

  return (
    <AdminPage
      eyebrow="Cardápio"
      title="Disponibilidade rápida"
      description="Pause ou libere produtos por unidade e programe quando itens temporariamente indisponíveis devem retornar."
      actions={<Button disabled={!dirtyKeys.length} onClick={applyLocalChanges} variant="primary">Validar {dirtyKeys.length || ""} alterações</Button>}
      metrics={[
        { label: "Produtos", value: String(products.length), detail: currentUnit?.name ?? "Sem unidade" },
        { label: "Disponíveis", value: String(availableCount), tone: "primary" },
        { label: "Indisponíveis", value: String(statesForUnit.length - availableCount), tone: statesForUnit.length - availableCount ? "warning" : "success" },
        { label: "Retornos programados", value: String(scheduledCount) },
      ]}
    >
      <DemoDataNotice>As mudanças abaixo são operacionais apenas nesta visualização. A integração futura deverá validar disponibilidade no servidor antes de aceitar o pedido.</DemoDataNotice>
      {notice && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{notice}</div>}
      <div className="flex flex-col gap-3 rounded-xl border border-admin-border bg-admin-surface p-4 lg:flex-row lg:items-end">
        <label className="grid gap-1 text-sm font-semibold text-admin-text"><span>Unidade</span><select className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3 font-normal" onChange={(event) => { setUnitId(event.target.value); setDirtyKeys([]); setNotice(""); }} value={unitId}>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></label>
        <label className="grid flex-1 gap-1 text-sm font-semibold text-admin-text"><span>Buscar produto</span><input className="min-h-11 rounded-lg border border-admin-border px-3 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" onChange={(event) => setQuery(event.target.value)} placeholder="Nome, slug ou SKU" type="search" value={query} /></label>
        <label className="grid gap-1 text-sm font-semibold text-admin-text"><span>Status</span><select className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3 font-normal" onChange={(event) => setFilter(event.target.value as AvailabilityFilter)} value={filter}><option value="all">Todos</option><option value="available">Disponíveis</option><option value="unavailable">Indisponíveis</option><option value="scheduled">Retorno programado</option></select></label>
        <div className="flex flex-wrap gap-2"><Button onClick={() => setAll(true)} size="sm">Liberar todos</Button><Button onClick={() => setAll(false)} size="sm">Pausar todos</Button></div>
      </div>

      <section aria-label={`Disponibilidade em ${currentUnit?.name ?? "unidade"}`} className="space-y-3">
        {visibleProducts.map((product) => {
          const key = availabilityKey(product.id, unitId);
          const state = availability[key];
          if (!state) return null;
          return (
            <article className={`rounded-xl border bg-admin-surface p-4 ${dirtyKeys.includes(key) ? "border-warning/30 ring-2 ring-warning/15" : "border-admin-border"}`} key={product.id}>
              <div className="grid gap-4 lg:grid-cols-[minmax(13rem,1fr)_auto_minmax(12rem,.7fr)_minmax(12rem,.8fr)] lg:items-end">
                <div className="self-center"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-admin-text">{product.name}</h2>{dirtyKeys.includes(key) && <StatusBadge tone="primary">Alterado</StatusBadge>}</div><p className="mt-1 text-xs text-admin-muted">{getStatusLabel(PRODUCT_TYPE_LABELS, product.type)} · {product.variants.map((variant) => variant.sku).join(", ")}</p></div>
                <button aria-pressed={state.available} className={`min-h-11 min-w-32 rounded-lg border px-4 text-sm font-semibold ${state.available ? "border-primary/30 bg-primary/10 text-primary" : "border-danger/30 bg-danger/10 text-danger"}`} onClick={() => update(product.id, { available: !state.available })} type="button">{state.available ? "Disponível" : "Indisponível"}</button>
                <label className="grid gap-1 text-xs font-semibold text-admin-muted"><span>Retorno programado</span><input className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm font-normal text-admin-text disabled:bg-admin-surface-muted" disabled={state.available} onChange={(event) => update(product.id, { unavailableUntil: event.target.value })} type="datetime-local" value={state.unavailableUntil} /></label>
                <label className="grid gap-1 text-xs font-semibold text-admin-muted"><span>Motivo</span><input className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm font-normal text-admin-text disabled:bg-admin-surface-muted" disabled={state.available} onChange={(event) => update(product.id, { reason: event.target.value })} placeholder="Ex.: falta de ingrediente" value={state.reason} /></label>
              </div>
            </article>
          );
        })}
        {!visibleProducts.length && <div className="rounded-xl border border-admin-border bg-admin-surface p-12 text-center"><h2 className="font-semibold">Nenhum produto encontrado</h2><p className="mt-1 text-sm text-admin-muted">Ajuste a busca ou o filtro de disponibilidade.</p></div>}
      </section>
    </AdminPage>
  );
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}
