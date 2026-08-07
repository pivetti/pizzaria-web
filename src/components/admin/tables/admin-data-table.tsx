"use client";

import { useMemo, useState, type ReactNode } from "react";

export type AdminColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  className?: string;
};

type SortState = { key: string; direction: "asc" | "desc" } | null;

type AdminDataTableProps<T extends { id: string }> = {
  rows: T[];
  columns: AdminColumn<T>[];
  caption: string;
  searchPlaceholder?: string;
  searchText?: (row: T) => string;
  pageSize?: number;
  selectable?: boolean;
  toolbar?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  renderMobile?: (row: T) => ReactNode;
  onSelectionChange?: (ids: string[]) => void;
};

export function AdminDataTable<T extends { id: string }>({
  rows,
  columns,
  caption,
  searchPlaceholder = "Buscar nesta lista",
  searchText,
  pageSize = 8,
  selectable = false,
  toolbar,
  emptyTitle = "Nenhum resultado encontrado",
  emptyDescription = "Tente ajustar a busca ou os filtros.",
  renderMobile,
  onSelectionChange,
}: AdminDataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = normalize(query);
    const matching = normalizedQuery
      ? rows.filter((row) => normalize(searchText?.(row) ?? JSON.stringify(row)).includes(normalizedQuery))
      : rows;

    if (!sort) return matching;
    const column = columns.find((candidate) => candidate.key === sort.key);
    if (!column?.sortValue) return matching;

    return [...matching].sort((a, b) => {
      const left = column.sortValue?.(a) ?? "";
      const right = column.sortValue?.(b) ?? "";
      const result = typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), "pt-BR", { numeric: true });
      return sort.direction === "asc" ? result : -result;
    });
  }, [columns, query, rows, searchText, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);
  const visibleIds = visibleRows.map((row) => row.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  function updateSelection(next: string[]) {
    setSelected(next);
    onSelectionChange?.(next);
  }

  function toggleSort(column: AdminColumn<T>) {
    if (!column.sortValue) return;
    setPage(1);
    setSort((current) => current?.key === column.key
      ? { key: column.key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key: column.key, direction: "asc" });
  }

  function toggleAllVisible() {
    const next = allVisibleSelected
      ? selected.filter((id) => !visibleIds.includes(id))
      : Array.from(new Set([...selected, ...visibleIds]));
    updateSelection(next);
  }

  return (
    <section className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface" aria-label={caption}>
      <div className="flex flex-col gap-3 border-b border-admin-border p-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full max-w-md">
          <span className="sr-only">{searchPlaceholder}</span>
          <svg aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input
            type="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            placeholder={searchPlaceholder}
            className="min-h-11 w-full rounded-lg border border-admin-border bg-admin-surface-elevated py-2 pl-10 pr-3 text-sm text-admin-text outline-none placeholder:text-admin-muted focus:border-primary focus:ring-2 focus:ring-primary/25"
          />
        </label>
        {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
      </div>

      {selected.length > 0 && (
        <div className="flex min-h-11 items-center justify-between gap-3 border-b border-primary/40 bg-primary/10 px-4 py-2 text-sm text-admin-text" role="status">
          <span><strong>{selected.length}</strong> {selected.length === 1 ? "item selecionado" : "itens selecionados"}</span>
          <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline" onClick={() => updateSelection([])}>Limpar seleção</button>
        </div>
      )}

      {visibleRows.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-admin-surface-elevated text-admin-muted" aria-hidden="true">—</div>
          <h3 className="mt-4 font-semibold text-admin-text">{emptyTitle}</h3>
          <p className="mt-1 text-sm text-admin-muted">{emptyDescription}</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">{caption}</caption>
              <thead className="bg-admin-surface-muted text-xs font-semibold uppercase tracking-[0.04em] text-admin-muted">
                <tr>
                  {selectable && (
                    <th scope="col" className="w-12 px-4 py-3">
                      <input type="checkbox" aria-label="Selecionar itens desta página" checked={allVisibleSelected} onChange={toggleAllVisible} className="h-4 w-4 accent-primary" />
                    </th>
                  )}
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      aria-sort={column.sortValue
                        ? sort?.key === column.key
                          ? sort.direction === "asc" ? "ascending" : "descending"
                          : "none"
                        : undefined}
                      className={`whitespace-nowrap px-4 py-3 ${column.className ?? ""}`}
                    >
                      {column.sortValue ? (
                        <button type="button" onClick={() => toggleSort(column)} className="inline-flex min-h-8 items-center gap-1 rounded px-1 text-left hover:bg-admin-surface-elevated" aria-label={`Ordenar por ${column.header}`}>
                          {column.header}
                          <span aria-hidden="true">{sort?.key === column.key ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</span>
                        </button>
                      ) : column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border">
                {visibleRows.map((row) => (
                  <tr key={row.id} className="text-admin-text hover:bg-admin-surface-elevated">
                    {selectable && (
                      <td className="px-4 py-3">
                        <input type="checkbox" aria-label={`Selecionar item ${row.id}`} checked={selected.includes(row.id)} onChange={() => updateSelection(selected.includes(row.id) ? selected.filter((id) => id !== row.id) : [...selected, row.id])} className="h-4 w-4 accent-primary" />
                      </td>
                    )}
                    {columns.map((column) => <td key={column.key} className={`px-4 py-3 align-middle ${column.className ?? ""}`}>{column.cell(row)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-admin-border md:hidden">
            {visibleRows.map((row) => (
              <article key={row.id} className="p-4">
                {selectable && (
                  <label className="mb-3 flex min-h-10 items-center gap-2 text-sm font-semibold text-admin-muted">
                    <input type="checkbox" checked={selected.includes(row.id)} onChange={() => updateSelection(selected.includes(row.id) ? selected.filter((id) => id !== row.id) : [...selected, row.id])} className="h-4 w-4 accent-primary" /> Selecionar
                  </label>
                )}
                {renderMobile ? renderMobile(row) : (
                  <dl className="grid gap-3">
                    {columns.map((column) => (
                      <div key={column.key} className="grid grid-cols-[minmax(6rem,0.4fr)_1fr] items-start gap-3">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-admin-muted">{column.header}</dt>
                        <dd className="min-w-0 break-words text-sm text-admin-text">{column.cell(row)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      <footer className="flex flex-col gap-3 border-t border-admin-border px-4 py-3 text-sm text-admin-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          {filteredRows.length === 0 ? "0 resultados" : `${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filteredRows.length)} de ${filteredRows.length}`}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage === 1} className="min-h-10 rounded-lg border border-admin-border bg-admin-surface-elevated px-3 font-semibold text-admin-text disabled:opacity-40">Anterior</button>
          <span aria-live="polite" className="min-w-20 text-center">Página {safePage} de {pageCount}</span>
          <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={safePage === pageCount} className="min-h-10 rounded-lg border border-admin-border bg-admin-surface-elevated px-3 font-semibold text-admin-text disabled:opacity-40">Próxima</button>
        </div>
      </footer>
    </section>
  );
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}
