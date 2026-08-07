"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ReportSummary } from "@/features/admin/types";
import { downloadCsv } from "@/features/admin/utils/csv";
import { DEFAULT_REPORT_FROM, DEFAULT_REPORT_TO } from "@/features/admin/utils/report";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";

interface ReportControlsProps {
  readonly units: ReadonlyArray<{ id: string; name: string }>;
  readonly categories?: ReadonlyArray<{ id: string; name: string }>;
  readonly products?: ReadonlyArray<{ id: string; name: string }>;
  readonly initialFrom?: string;
  readonly initialTo?: string;
  readonly initialUnit?: string;
  readonly initialFulfillment?: string;
  readonly initialStatus?: string;
  readonly initialPayment?: string;
  readonly initialCategory?: string;
  readonly initialProduct?: string;
  readonly summary: ReportSummary;
}

export function ReportControls(props: ReportControlsProps) {
  const resetKey = JSON.stringify([
    props.initialFrom ?? DEFAULT_REPORT_FROM,
    props.initialTo ?? DEFAULT_REPORT_TO,
    props.initialUnit ?? "all",
    props.initialFulfillment ?? "all",
    props.initialStatus ?? "all",
    props.initialPayment ?? "all",
    props.initialCategory ?? "all",
    props.initialProduct ?? "all",
  ]);
  return <ReportControlsForm key={resetKey} {...props} />;
}

function ReportControlsForm({ units, categories = [], products = [], initialFrom = DEFAULT_REPORT_FROM, initialTo = DEFAULT_REPORT_TO, initialUnit = "all", initialFulfillment = "all", initialStatus = "all", initialPayment = "all", initialCategory = "all", initialProduct = "all", summary }: ReportControlsProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [unit, setUnit] = useState(initialUnit);
  const [fulfillment, setFulfillment] = useState(initialFulfillment);
  const [status, setStatus] = useState(initialStatus);
  const [payment, setPayment] = useState(initialPayment);
  const [category, setCategory] = useState(initialCategory);
  const [product, setProduct] = useState(initialProduct);
  const [error, setError] = useState("");

  function apply() {
    if (!from || !to || from > to) { setError("Informe um período válido."); return; }
    setError("");
    const params = new URLSearchParams({ from, to });
    if (unit !== "all") params.set("unit", unit);
    if (fulfillment !== "all") params.set("fulfillment", fulfillment);
    if (status !== "all") params.set("status", status);
    if (payment !== "all") params.set("payment", payment);
    if (category !== "all") params.set("category", category);
    if (product !== "all") params.set("product", product);
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  function exportSummary() {
    downloadCsv("relatorio-chefia-demonstrativo.csv", [summary], [
      { header: "Faturamento bruto", value: (row) => formatCurrency(row.grossRevenue) },
      { header: "Faturamento líquido", value: (row) => formatCurrency(row.netRevenue) },
      { header: "Pedidos", value: (row) => formatNumber(row.totalOrders) },
      { header: "Ticket médio", value: (row) => formatCurrency(row.averageTicket) },
      { header: "Descontos", value: (row) => formatCurrency(row.totalDiscounts) },
      { header: "Taxas de entrega", value: (row) => formatCurrency(row.totalDeliveryFees) },
    ]);
  }

  return <section className="rounded-xl border border-admin-border bg-admin-surface p-4 text-admin-text" aria-label="Filtros do relatório"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"><FilterLabel label="Data inicial"><input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} className={controlClass} /></FilterLabel><FilterLabel label="Data final"><input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} className={controlClass} /></FilterLabel><FilterLabel label="Unidade"><select value={unit} onChange={(event) => setUnit(event.target.value)} className={controlClass}><option value="all">Todas as unidades</option>{units.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FilterLabel><FilterLabel label="Tipo de pedido"><select value={fulfillment} onChange={(event) => setFulfillment(event.target.value)} className={controlClass}><option value="all">Todos os tipos</option><option value="DELIVERY">Delivery</option><option value="PICKUP">Retirada</option></select></FilterLabel><FilterLabel label="Status do pedido"><select value={status} onChange={(event) => setStatus(event.target.value)} className={controlClass}><option value="all">Todos os status</option><option value="COMPLETED">Concluído</option><option value="CANCELED">Cancelado</option><option value="PREPARING">Em preparação</option></select></FilterLabel><FilterLabel label="Pagamento"><select value={payment} onChange={(event) => setPayment(event.target.value)} className={controlClass}><option value="all">Todos os métodos</option><option value="PIX">PIX</option><option value="CREDIT_CARD">Cartão de crédito</option><option value="DEBIT_CARD">Cartão de débito</option><option value="CASH">Dinheiro</option></select></FilterLabel>{categories.length > 0 && <FilterLabel label="Categoria"><select value={category} onChange={(event) => setCategory(event.target.value)} className={controlClass}><option value="all">Todas as categorias</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FilterLabel>}{products.length > 0 && <FilterLabel label="Produto"><select value={product} onChange={(event) => setProduct(event.target.value)} className={controlClass}><option value="all">Todos os produtos</option>{products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FilterLabel>}</div><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={apply} disabled={pending} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50">{pending ? "Atualizando…" : "Aplicar filtros"}</button><button type="button" onClick={exportSummary} className="min-h-11 rounded-lg border border-admin-border bg-admin-surface-elevated px-4 text-sm font-semibold text-admin-text hover:border-primary/50 hover:text-primary">Exportar CSV</button></div>{error && <p role="alert" className="mt-2 text-sm font-semibold text-danger">{error}</p>}<p className="mt-3 text-xs text-admin-muted">Exportação UTF-8 gerada no navegador apenas com dados demonstrativos.</p></section>;
}

const controlClass = "mt-1.5 min-h-11 w-full rounded-lg border border-admin-border bg-admin-surface-elevated px-3 font-normal text-admin-text outline-none focus:border-primary";
function FilterLabel({ label, children }: { label: string; children: React.ReactNode }) { return <label className="text-sm font-semibold text-admin-text">{label}{children}</label>; }
