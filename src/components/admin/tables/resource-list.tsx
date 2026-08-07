"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDateTime } from "@/features/admin/utils/format";
import { AdminDataTable, type AdminColumn } from "./admin-data-table";

export type ResourceField = {
  key: string;
  label: string;
  format?: "text" | "number" | "currency" | "date" | "status";
};

export type ResourceRecord = {
  id: string;
  values: Record<string, string | number>;
  href?: string;
};

type ResourceListProps = {
  caption: string;
  fields: ResourceField[];
  records: ResourceRecord[];
  searchPlaceholder?: string;
  filterField?: string;
  filterLabel?: string;
  selectable?: boolean;
  emptyTitle?: string;
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numberFormatter = new Intl.NumberFormat("pt-BR");

export function ResourceList({
  caption,
  fields,
  records,
  searchPlaceholder,
  filterField,
  filterLabel = "Todos os status",
  selectable = false,
  emptyTitle,
}: ResourceListProps) {
  const [filter, setFilter] = useState("all");
  const options = useMemo(() => filterField
    ? Array.from(new Set(records.map((record) => String(record.values[filterField] ?? "")).filter(Boolean)))
    : [], [filterField, records]);
  const visibleRecords = filter === "all" || !filterField
    ? records
    : records.filter((record) => String(record.values[filterField]) === filter);

  const columns: AdminColumn<ResourceRecord>[] = fields.map((field) => ({
    key: field.key,
    header: field.label,
    sortValue: (record) => record.values[field.key] ?? "",
    cell: (record) => formatCell(record.values[field.key] ?? "", field.format),
  }));

  if (records.some((record) => record.href)) {
    columns.push({
      key: "actions",
      header: "Ações",
      cell: (record) => record.href ? (
        <Link href={record.href} className="inline-flex min-h-10 items-center rounded-lg px-2 font-semibold text-primary hover:bg-primary/10">
          Ver detalhes <span className="ml-1" aria-hidden="true">→</span>
        </Link>
      ) : <span className="text-admin-muted">—</span>,
    });
  }

  return (
    <AdminDataTable
      rows={visibleRecords}
      columns={columns}
      caption={caption}
      selectable={selectable}
      searchPlaceholder={searchPlaceholder}
      searchText={(record) => Object.values(record.values).join(" ")}
      emptyTitle={emptyTitle}
      toolbar={filterField && options.length > 0 ? (
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-admin-text">
          <span className="sr-only">Filtrar lista</span>
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="min-h-11 rounded-lg border border-admin-border bg-admin-surface-elevated px-3 text-admin-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/25">
            <option value="all">{filterLabel}</option>
            {options.map((option) => <option value={option} key={option}>{option}</option>)}
          </select>
        </label>
      ) : undefined}
    />
  );
}

function formatCell(value: string | number, format: ResourceField["format"]) {
  if (format === "currency" && typeof value === "number") return currencyFormatter.format(value);
  if (format === "number" && typeof value === "number") return numberFormatter.format(value);
  if (format === "date") return formatDateTime(typeof value === "number" ? new Date(value) : value);
  if (format === "status") return <InlineStatus value={String(value)} />;
  return String(value);
}

function InlineStatus({ value }: { value: string }) {
  const normalized = value.toLocaleLowerCase("pt-BR");
  const tone = /cancel|falh|crític|sem estoque|esgot|bloque|inativ|indispon|desativ|expir|suspens|não compareceu/.test(normalized)
    ? "border-danger/35 bg-danger/10 text-danger"
    : /pago|conclu|entregue|pronto|normal/.test(normalized)
      ? "border-success/35 bg-success/10 text-success"
      : /ativo|disponível|preparando|agendado/.test(normalized)
        ? "border-primary/35 bg-primary/10 text-primary"
        : /confirm|em rota|atribuído/.test(normalized)
          ? "border-info/35 bg-info/10 text-info"
          : /pendente|baixo|atenção|atras|aguardando|processamento/.test(normalized)
            ? "border-warning/35 bg-warning/10 text-warning"
            : "border-admin-border bg-admin-surface-elevated text-admin-muted";
  return <span className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${tone}`}><span aria-hidden="true" className="mr-1.5">●</span>{value}</span>;
}
