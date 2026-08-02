"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { withAdminUnit } from "@/features/admin/utils/admin-unit";
import { AdminIcon } from "../ui/admin-icon";

export interface GlobalSearchRecord {
  readonly id: string;
  readonly type: "pedido" | "cliente" | "produto" | "reserva" | "pagamento" | "outro";
  readonly title: string;
  readonly subtitle?: string;
  readonly href: string;
  readonly keywords?: readonly string[];
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}

export function GlobalSearch({ records = [], selectedUnit = "all" }: { readonly records?: readonly GlobalSearchRecord[]; readonly selectedUnit?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const deferredQuery = useDeferredValue(query);
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = normalize(deferredQuery);
  const results = useMemo(() => {
    if (normalizedQuery.length < 2) return [];
    return records.filter((record) => normalize([record.title, record.subtitle, ...(record.keywords ?? [])].filter(Boolean).join(" ")).includes(normalizedQuery)).slice(0, 7);
  }, [normalizedQuery, records]);
  const open = focused && query.trim().length >= 2;
  const activeResult = results[activeIndex];

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase("pt-BR") === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  function moveActive(direction: 1 | -1) {
    if (!results.length) return;
    setActiveIndex((current) => (current + direction + results.length) % results.length);
  }

  return (
    <div className="admin-global-search" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <AdminIcon className="admin-global-search-icon" name="search" size={18} />
      <input
        aria-activedescendant={open && activeResult ? `${listboxId}-${activeIndex}` : undefined}
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-label="Busca global"
        onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); }}
        onFocus={() => setFocused(true)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") { event.preventDefault(); moveActive(1); }
          if (event.key === "ArrowUp") { event.preventDefault(); moveActive(-1); }
          if (event.key === "Escape") { setFocused(false); event.currentTarget.blur(); }
          if (event.key === "Enter" && activeResult) {
            event.preventDefault();
            setFocused(false);
            setQuery("");
            router.push(withAdminUnit(activeResult.href, selectedUnit));
          }
        }}
        placeholder="Buscar pedido, cliente, produto..."
        role="combobox"
        ref={inputRef}
        type="search"
        value={query}
      />
      <kbd aria-hidden="true">Ctrl K</kbd>
      {open && (
        <div className="admin-search-results" id={listboxId} role="listbox">
          {normalizedQuery.length < 2 ? (
            <p>Digite ao menos dois caracteres.</p>
          ) : results.length ? results.map((record, index) => (
            <Link
              aria-selected={index === activeIndex}
              className={index === activeIndex ? "is-active" : undefined}
              href={withAdminUnit(record.href, selectedUnit)}
              id={`${listboxId}-${index}`}
              key={record.id}
              onClick={() => { setFocused(false); setQuery(""); }}
              onMouseEnter={() => setActiveIndex(index)}
              role="option"
            >
              <span><strong>{record.title}</strong>{record.subtitle && <small>{record.subtitle}</small>}</span>
              <em>{record.type}</em>
            </Link>
          )) : <p>Nenhum registro demonstrativo encontrado.</p>}
        </div>
      )}
    </div>
  );
}
