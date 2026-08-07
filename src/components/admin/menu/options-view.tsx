"use client";

import { useMemo, useRef, useState } from "react";
import type { MenuOption, OptionGroup, OptionGroupType, StoreUnit } from "@/features/admin/types";
import { formatCurrency } from "@/features/admin/utils/format";
import { AdminInput, AdminSelect, AdminToggle } from "@/components/admin/forms/admin-fields";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { Button } from "@/components/admin/ui/button";
import { Modal } from "@/components/admin/ui/modal";
import { StatusBadge } from "@/components/admin/ui/status-badge";

const groupTypeLabels: Record<OptionGroupType, string> = {
  CRUST: "Borda",
  EXTRA: "Adicional",
  REMOVAL: "Remoção",
  SIDE: "Acompanhamento",
  CHOICE: "Escolha",
};

type Editor = { kind: "group" } | { kind: "option"; groupId: string };
type GroupDraft = { name: string; type: OptionGroupType; minimum: string; maximum: string; required: boolean };
type OptionDraft = { name: string; price: string; active: boolean };
const emptyGroup: GroupDraft = { name: "", type: "CHOICE", minimum: "0", maximum: "1", required: false };
const emptyOption: OptionDraft = { name: "", price: "0", active: true };

export function OptionsView({ initialGroups, units }: { readonly initialGroups: readonly OptionGroup[]; readonly units: readonly StoreUnit[] }) {
  const [groups, setGroups] = useState<OptionGroup[]>(() => initialGroups.map((group) => ({ ...group, options: [...group.options] })));
  const [query, setQuery] = useState("");
  const [type, setType] = useState<OptionGroupType | "all">("all");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [groupDraft, setGroupDraft] = useState<GroupDraft>(emptyGroup);
  const [optionDraft, setOptionDraft] = useState<OptionDraft>(emptyOption);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sequence = useRef(1);
  const normalizedQuery = normalize(query);
  const visibleGroups = useMemo(() => groups.filter((group) => {
    if (type !== "all" && group.type !== type) return false;
    if (!normalizedQuery) return true;
    return normalize(`${group.name} ${group.description ?? ""} ${group.options.map((option) => option.name).join(" ")}`).includes(normalizedQuery);
  }), [groups, normalizedQuery, type]);

  function openGroup() {
    setEditor({ kind: "group" });
    setGroupDraft(emptyGroup);
    setError("");
  }

  function openOption(groupId: string) {
    setEditor({ kind: "option", groupId });
    setOptionDraft(emptyOption);
    setError("");
  }

  function saveEditor() {
    if (editor?.kind === "group") {
      const minimum = Number(groupDraft.minimum);
      const maximum = Number(groupDraft.maximum);
      if (!groupDraft.name.trim() || minimum < 0 || maximum < 1 || minimum > maximum) {
        setError("Informe o nome e limites válidos; o máximo deve ser igual ou maior que o mínimo.");
        return;
      }
      const group: OptionGroup = {
        id: `local-option-group-${sequence.current++}`,
        name: groupDraft.name.trim(),
        type: groupDraft.type,
        minimumSelections: minimum,
        maximumSelections: maximum,
        required: groupDraft.required,
        active: true,
        order: groups.length + 1,
        options: [],
      };
      setGroups((current) => [...current, group]);
      setNotice(`${group.name} foi adicionado apenas ao estado local.`);
    }
    if (editor?.kind === "option") {
      const price = Number(optionDraft.price);
      if (!optionDraft.name.trim() || price < 0) {
        setError("Informe o nome e um ajuste de preço igual ou maior que zero.");
        return;
      }
      const option: MenuOption = {
        id: `local-option-${sequence.current++}`,
        name: optionDraft.name.trim(),
        priceAdjustment: price,
        active: optionDraft.active,
        order: (groups.find((group) => group.id === editor.groupId)?.options.length ?? 0) + 1,
        availability: units.map((unit) => ({ unitId: unit.id, available: true })),
      };
      setGroups((current) => current.map((group) => group.id === editor.groupId ? { ...group, options: [...group.options, option] } : group));
      setNotice(`${option.name} foi adicionada apenas ao estado local.`);
    }
    setEditor(null);
  }

  function toggleGroup(group: OptionGroup) {
    setGroups((current) => current.map((item) => item.id === group.id ? { ...item, active: !item.active } : item));
    setNotice(`${group.name} foi ${group.active ? "desativado" : "ativado"} localmente.`);
  }

  function toggleOption(groupId: string, option: MenuOption) {
    setGroups((current) => current.map((group) => group.id === groupId ? { ...group, options: group.options.map((item) => item.id === option.id ? { ...item, active: !item.active } : item) } : group));
    setNotice(`${option.name} foi ${option.active ? "desativada" : "ativada"} localmente.`);
  }

  const optionCount = groups.reduce((total, group) => total + group.options.length, 0);
  return (
    <AdminPage
      eyebrow="Cardápio"
      title="Grupos e opções"
      description="Gerencie bordas, adicionais, remoções e escolhas que personalizam os produtos."
      actions={<Button onClick={openGroup} variant="primary">Novo grupo</Button>}
      metrics={[
        { label: "Grupos", value: String(groups.length) },
        { label: "Grupos ativos", value: String(groups.filter((group) => group.active).length), tone: "primary" },
        { label: "Opções", value: String(optionCount) },
        { label: "Opções inativas", value: String(groups.reduce((total, group) => total + group.options.filter((option) => !option.active).length, 0)), tone: "warning" },
      ]}
    >
      <DemoDataNotice />
      {notice && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{notice}</div>}
      <div className="flex flex-col gap-3 rounded-xl border border-admin-border bg-admin-surface p-4 sm:flex-row">
        <label className="flex-1"><span className="sr-only">Buscar grupos e opções</span><input className="min-h-11 w-full rounded-lg border border-admin-border px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" onChange={(event) => setQuery(event.target.value)} placeholder="Buscar grupo ou opção" type="search" value={query} /></label>
        <label><span className="sr-only">Filtrar por tipo de grupo</span><select className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm" onChange={(event) => setType(event.target.value as OptionGroupType | "all")} value={type}><option value="all">Todos os tipos</option>{Object.entries(groupTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>

      {visibleGroups.length ? <div className="grid gap-4 xl:grid-cols-2">
        {visibleGroups.map((group) => (
          <section className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface" key={group.id}>
            <header className="flex flex-col gap-3 border-b border-admin-border p-4 sm:flex-row sm:items-start sm:justify-between">
              <div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-admin-text">{group.name}</h2><StatusBadge tone={group.active ? "primary" : "neutral"}>{group.active ? "Ativo" : "Inativo"}</StatusBadge></div><p className="mt-1 text-xs text-admin-muted">{groupTypeLabels[group.type]} · mínimo {group.minimumSelections} · máximo {group.maximumSelections} · {group.required ? "obrigatório" : "opcional"}</p></div>
              <div className="flex flex-wrap gap-2"><Button onClick={() => openOption(group.id)} size="sm">Adicionar opção</Button><Button onClick={() => toggleGroup(group)} size="sm" variant="ghost">{group.active ? "Desativar" : "Ativar"}</Button></div>
            </header>
            {group.options.length ? <ul className="divide-y divide-admin-border">
              {group.options.map((option) => <li className="flex min-h-14 items-center gap-3 px-4 py-3" key={option.id}><span className="min-w-0 flex-1"><strong className="block truncate text-sm text-admin-text">{option.name}</strong><small className="text-admin-muted">{option.priceAdjustment ? `+ ${formatCurrency(option.priceAdjustment)}` : "Sem acréscimo"}</small></span><StatusBadge tone={option.active ? "primary" : "neutral"}>{option.active ? "Ativa" : "Inativa"}</StatusBadge><Button ariaLabel={`${option.active ? "Desativar" : "Ativar"} ${option.name}`} onClick={() => toggleOption(group.id, option)} size="sm" variant="ghost">{option.active ? "Desativar" : "Ativar"}</Button></li>)}
            </ul> : <p className="p-5 text-center text-sm text-admin-muted">Nenhuma opção cadastrada neste grupo.</p>}
          </section>
        ))}
      </div> : <div className="rounded-xl border border-admin-border bg-admin-surface p-12 text-center"><h2 className="font-semibold">Nenhum grupo encontrado</h2><p className="mt-1 text-sm text-admin-muted">Ajuste a busca ou o filtro.</p></div>}

      <Modal
        footer={<><Button onClick={() => setEditor(null)}>Cancelar</Button><Button onClick={saveEditor} variant="primary">Validar inclusão</Button></>}
        onClose={() => setEditor(null)}
        open={editor !== null}
        size="sm"
        title={editor?.kind === "group" ? "Novo grupo de opções" : "Nova opção"}
      >
        <div className="space-y-4">
          {error && <p className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger" role="alert">{error}</p>}
          {editor?.kind === "group" ? <>
            <AdminInput label="Nome do grupo" onChange={(event) => setGroupDraft((current) => ({ ...current, name: event.target.value }))} required value={groupDraft.name} />
            <AdminSelect label="Tipo" onChange={(event) => setGroupDraft((current) => ({ ...current, type: event.target.value as OptionGroupType }))} value={groupDraft.type}>{Object.entries(groupTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminSelect>
            <div className="grid grid-cols-2 gap-4"><AdminInput label="Mínimo" min="0" onChange={(event) => setGroupDraft((current) => ({ ...current, minimum: event.target.value }))} type="number" value={groupDraft.minimum} /><AdminInput label="Máximo" min="1" onChange={(event) => setGroupDraft((current) => ({ ...current, maximum: event.target.value }))} type="number" value={groupDraft.maximum} /></div>
            <AdminToggle checked={groupDraft.required} label="Seleção obrigatória" onChange={(required) => setGroupDraft((current) => ({ ...current, required }))} />
          </> : <>
            <AdminInput label="Nome da opção" onChange={(event) => setOptionDraft((current) => ({ ...current, name: event.target.value }))} required value={optionDraft.name} />
            <AdminInput label="Acréscimo (R$)" min="0" onChange={(event) => setOptionDraft((current) => ({ ...current, price: event.target.value }))} step="0.01" type="number" value={optionDraft.price} />
            <AdminToggle checked={optionDraft.active} label="Opção ativa" onChange={(active) => setOptionDraft((current) => ({ ...current, active }))} />
          </>}
        </div>
      </Modal>
    </AdminPage>
  );
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}
