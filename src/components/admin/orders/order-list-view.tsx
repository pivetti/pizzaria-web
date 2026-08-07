"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { Button } from "@/components/admin/ui/button";
import { Modal } from "@/components/admin/ui/modal";
import { useAdminUnitFilter } from "@/components/admin/layout/use-admin-unit-filter";
import type {
  FulfillmentType,
  Order,
  OrderOrigin,
  OrderStatus,
  PaymentMethod,
  StoreUnit,
} from "@/features/admin/types";
import { downloadCsv } from "@/features/admin/utils/csv";
import {
  FULFILLMENT_LABELS,
  ORDER_ORIGIN_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from "@/features/admin/utils/format";
import {
  getNextOrderStatus,
  isOrderDelayed,
  OrderStatusBadge,
} from "./order-status-badge";

export interface OrderListViewProps {
  readonly initialOrders: ReadonlyArray<Order>;
  readonly units: ReadonlyArray<StoreUnit>;
  readonly referenceTime: string;
  readonly initialStatus?: OrderStatus;
  readonly initialUnit?: string;
}

type SortKey = "createdAt" | "number" | "customer" | "total" | "status";
type SelectFilter<T extends string> = T | "ALL";

interface OrderRow {
  readonly order: Order;
  readonly status: OrderStatus;
}

const allStatuses = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];
const allFulfillmentTypes = Object.keys(FULFILLMENT_LABELS) as FulfillmentType[];
const allPaymentMethods = Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[];
const allOrigins = Object.keys(ORDER_ORIGIN_LABELS) as OrderOrigin[];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

function hasOrderNotes(order: Order) {
  return Boolean(
    order.notes ||
      order.internalNotes ||
      order.items.some((item) => item.notes),
  );
}

function compareRows(left: OrderRow, right: OrderRow, key: SortKey) {
  if (key === "createdAt") return Date.parse(left.order.createdAt) - Date.parse(right.order.createdAt);
  if (key === "total") return left.order.totals.total - right.order.totals.total;
  if (key === "customer") return left.order.customer.name.localeCompare(right.order.customer.name, "pt-BR");
  if (key === "status") return ORDER_STATUS_LABELS[left.status].localeCompare(ORDER_STATUS_LABELS[right.status], "pt-BR");
  return left.order.number.localeCompare(right.order.number, "pt-BR", { numeric: true });
}

function filterSelectClass() {
  return "min-h-11 w-full rounded-lg border border-admin-border bg-admin-surface px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25";
}

function OrderQuickView({
  order,
  status,
  unitName,
  open,
  onClose,
}: {
  readonly order: Order;
  readonly status: OrderStatus;
  readonly unitName: string;
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Pedido ${order.number}`}
      description="Visualização rápida — alterações locais não são persistidas."
      size="lg"
      footer={
        <>
          <Button onClick={onClose}>Fechar</Button>
          <Button href={`/admin/pedidos/${encodeURIComponent(order.id)}`} variant="primary">
            Abrir detalhes
          </Button>
        </>
      }
    >
      <div className="grid gap-5 text-sm sm:grid-cols-2">
        <section>
          <h3 className="font-bold text-admin-text">Resumo</h3>
          <dl className="mt-3 grid gap-2">
            <div className="flex justify-between gap-4"><dt className="text-admin-muted">Status</dt><dd><OrderStatusBadge status={status} /></dd></div>
            <div className="flex justify-between gap-4"><dt className="text-admin-muted">Cliente</dt><dd className="text-right font-medium">{order.customer.name}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-admin-muted">Recebimento</dt><dd>{FULFILLMENT_LABELS[order.fulfillmentType]}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-admin-muted">Unidade</dt><dd className="text-right">{unitName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-admin-muted">Total</dt><dd className="font-bold">{formatCurrency(order.totals.total)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-admin-muted">Pagamento</dt><dd>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd></div>
          </dl>
        </section>
        <section>
          <h3 className="font-bold text-admin-text">Itens</h3>
          <ul className="mt-3 space-y-2">
            {order.items.map((item) => (
              <li key={item.id} className="rounded-lg bg-admin-surface-muted p-3">
                <div className="flex justify-between gap-3">
                  <span className="font-semibold">{item.quantity}× {item.productName}</span>
                  <span>{formatCurrency(item.totalPrice)}</span>
                </div>
                {item.variantName ? <p className="mt-1 text-xs text-admin-muted">{item.variantName}</p> : null}
                {item.flavors.length > 0 ? <p className="mt-1 text-xs text-admin-muted">Sabores: {item.flavors.map((flavor) => flavor.name).join(", ")}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {order.notes ? (
        <div className="mt-5 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
          <strong>Observação:</strong> {order.notes}
        </div>
      ) : null}
    </Modal>
  );
}

export function OrderListView({
  initialOrders,
  units,
  referenceTime,
  initialStatus,
  initialUnit,
}: OrderListViewProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<SelectFilter<OrderStatus>>(initialStatus ?? "ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [fulfillmentFilter, setFulfillmentFilter] = useState<SelectFilter<FulfillmentType>>("ALL");
  const [paymentFilter, setPaymentFilter] = useState<SelectFilter<PaymentMethod>>("ALL");
  const [originFilter, setOriginFilter] = useState<SelectFilter<OrderOrigin>>("ALL");
  const { unitId: unitFilter, selectUnit: setUnitFilter } = useAdminUnitFilter({ initialUnitId: initialUnit, units });
  const [minimumTotal, setMinimumTotal] = useState("");
  const [maximumTotal, setMaximumTotal] = useState("");
  const [delayedOnly, setDelayedOnly] = useState(false);
  const [withNotesOnly, setWithNotesOnly] = useState(false);
  const [canceledOnly, setCanceledOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<ReadonlyArray<string>>([]);
  const [statusOverrides, setStatusOverrides] = useState<Readonly<Record<string, OrderStatus>>>({});
  const [quickOrderId, setQuickOrderId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const unitNames = useMemo(
    () => new Map(units.map((unit) => [unit.id, unit.name])),
    [units],
  );

  const filteredRows = useMemo(() => {
    const normalizedQuery = normalize(query);
    const minimum = minimumTotal === "" ? null : Number(minimumTotal);
    const maximum = maximumTotal === "" ? null : Number(maximumTotal);

    return initialOrders
      .map<OrderRow>((order) => ({
        order,
        status: statusOverrides[order.id] ?? order.status,
      }))
      .filter(({ order, status }) => {
        const searchText = normalize(
          [
            order.number,
            order.customer.name,
            order.customer.phone,
            order.customer.email ?? "",
            ...order.items.map((item) => item.productName),
          ].join(" "),
        );
        const createdDate = order.createdAt.slice(0, 10);
        if (normalizedQuery && !searchText.includes(normalizedQuery)) return false;
        if (dateFrom && createdDate < dateFrom) return false;
        if (dateTo && createdDate > dateTo) return false;
        if (statusFilter !== "ALL" && status !== statusFilter) return false;
        if (fulfillmentFilter !== "ALL" && order.fulfillmentType !== fulfillmentFilter) return false;
        if (paymentFilter !== "ALL" && order.paymentMethod !== paymentFilter) return false;
        if (originFilter !== "ALL" && order.origin !== originFilter) return false;
        if (unitFilter !== "ALL" && order.unitId !== unitFilter) return false;
        if (minimum !== null && Number.isFinite(minimum) && order.totals.total < minimum) return false;
        if (maximum !== null && Number.isFinite(maximum) && order.totals.total > maximum) return false;
        if (delayedOnly && !isOrderDelayed(order, referenceTime, status)) return false;
        if (withNotesOnly && !hasOrderNotes(order)) return false;
        if (canceledOnly && status !== "CANCELED") return false;
        return true;
      })
      .sort((left, right) => {
        const comparison = compareRows(left, right, sortKey);
        return sortDirection === "asc" ? comparison : -comparison;
      });
  }, [
    canceledOnly,
    dateFrom,
    dateTo,
    delayedOnly,
    fulfillmentFilter,
    initialOrders,
    maximumTotal,
    minimumTotal,
    originFilter,
    paymentFilter,
    query,
    referenceTime,
    sortDirection,
    sortKey,
    statusFilter,
    statusOverrides,
    unitFilter,
    withNotesOnly,
  ]);

  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);
  const visibleIds = visibleRows.map(({ order }) => order.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const quickRow = quickOrderId
    ? initialOrders.find((order) => order.id === quickOrderId)
    : undefined;

  function resetPage() {
    setPage(1);
    setFeedback(null);
  }

  function resetFilters() {
    setQuery("");
    setStatusFilter("ALL");
    setDateFrom("");
    setDateTo("");
    setFulfillmentFilter("ALL");
    setPaymentFilter("ALL");
    setOriginFilter("ALL");
    setUnitFilter("ALL");
    setMinimumTotal("");
    setMaximumTotal("");
    setDelayedOnly(false);
    setWithNotesOnly(false);
    setCanceledOnly(false);
    setPage(1);
  }

  function toggleSort(nextKey: SortKey) {
    setSortDirection((current) =>
      sortKey === nextKey ? (current === "asc" ? "desc" : "asc") : "asc",
    );
    setSortKey(nextKey);
    setPage(1);
  }

  function toggleVisibleSelection() {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds])),
    );
  }

  function toggleOrderSelection(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    );
  }

  function updateOrderStatus(order: Order, status: OrderStatus) {
    if (status === "CANCELED") {
      setFeedback(`Para cancelar o pedido ${order.number}, abra o detalhe e informe um motivo.`);
      return;
    }
    setStatusOverrides((current) => ({ ...current, [order.id]: status }));
    setFeedback(
      `Pedido ${order.number} alterado para “${ORDER_STATUS_LABELS[status]}” somente nesta demonstração.`,
    );
  }

  function statusOptions(order: Order, status: OrderStatus) {
    const nextStatus = getNextOrderStatus(status, order.fulfillmentType);
    return nextStatus ? [status, nextStatus] : [status];
  }

  function advanceSelectedOrders() {
    setStatusOverrides((current) =>
      selectedIds.reduce<Readonly<Record<string, OrderStatus>>>((result, id) => {
        const order = initialOrders.find((candidate) => candidate.id === id);
        if (!order) return result;
        const currentStatus = result[id] ?? order.status;
        const nextStatus = getNextOrderStatus(currentStatus, order.fulfillmentType);
        return nextStatus ? { ...result, [id]: nextStatus } : result;
      }, current),
    );
    setFeedback(
      `${formatNumber(selectedIds.length)} pedido(s) avançado(s) quando permitido. Alteração apenas local.`,
    );
  }

  function exportOrders() {
    downloadCsv(
      "pedidos-chefia-demonstracao.csv",
      filteredRows.map(({ order, status }) => ({ order, status })),
      [
        { header: "Pedido", value: ({ order }) => order.number },
        { header: "Data e hora", value: ({ order }) => formatDateTime(order.createdAt) },
        { header: "Cliente", value: ({ order }) => order.customer.name },
        { header: "Telefone", value: ({ order }) => order.customer.phone },
        { header: "Recebimento", value: ({ order }) => FULFILLMENT_LABELS[order.fulfillmentType] },
        { header: "Status", value: ({ status }) => ORDER_STATUS_LABELS[status] },
        { header: "Itens", value: ({ order }) => order.items.reduce((sum, item) => sum + item.quantity, 0) },
        { header: "Total", value: ({ order }) => formatCurrency(order.totals.total) },
        { header: "Pagamento", value: ({ order }) => PAYMENT_METHOD_LABELS[order.paymentMethod] },
        { header: "Origem", value: ({ order }) => ORDER_ORIGIN_LABELS[order.origin] },
        { header: "Unidade", value: ({ order }) => unitNames.get(order.unitId) ?? order.unitId },
      ],
    );
    setFeedback(`${formatNumber(filteredRows.length)} pedido(s) exportado(s) em CSV UTF-8.`);
  }

  function renderSortButton(label: string, column: SortKey) {
    const active = sortKey === column;
    return (
      <button
        type="button"
        className="inline-flex min-h-9 items-center gap-1 rounded px-1 text-left hover:bg-admin-surface-muted"
        onClick={() => toggleSort(column)}
        aria-label={`Ordenar por ${label}`}
      >
        {label}
        <span aria-hidden="true">{active ? (sortDirection === "asc" ? "↑" : "↓") : "↕"}</span>
      </button>
    );
  }

  return (
    <AdminPage
      eyebrow="Operação"
      title="Pedidos"
      description="Filtre, acompanhe e avance pedidos sem perder o contexto do atendimento."
      actions={
        <>
          <Button href="/admin/pedidos/kanban">Ver kanban</Button>
          <Button onClick={exportOrders}>Exportar CSV</Button>
          <Button href="/pedido" variant="primary">Novo pedido</Button>
        </>
      }
      metrics={[
        { label: "Pedidos encontrados", value: formatNumber(filteredRows.length) },
        { label: "Atrasados", value: formatNumber(filteredRows.filter(({ order, status }) => isOrderDelayed(order, referenceTime, status)).length), tone: "warning" },
        { label: "Em preparação", value: formatNumber(filteredRows.filter(({ status }) => status === "PREPARING").length), tone: "warning" },
        { label: "Total filtrado", value: formatCurrency(filteredRows.reduce((sum, { order }) => sum + order.totals.total, 0)), tone: "success" },
      ]}
    >
      <DemoDataNotice>
        Dados demonstrativos. Status, seleção e exportação funcionam localmente; nenhuma alteração é persistida.
      </DemoDataNotice>

      <section className="rounded-xl border border-admin-border bg-admin-surface p-4 sm:p-5" aria-labelledby="order-filters-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="order-filters-heading" className="font-semibold text-admin-text">Filtros avançados</h2>
            <p className="mt-1 text-sm text-admin-muted">Combine os campos para localizar pedidos específicos.</p>
          </div>
          <Button onClick={resetFilters} size="sm">Limpar filtros</Button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-1 text-sm font-semibold text-admin-text lg:col-span-2">
            Busca
            <input
              type="search"
              className={filterSelectClass()}
              placeholder="Número, cliente, telefone ou produto"
              value={query}
              onChange={(event) => { setQuery(event.currentTarget.value); resetPage(); }}
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Data inicial
            <input type="date" className={filterSelectClass()} value={dateFrom} max={dateTo || undefined} onChange={(event) => { setDateFrom(event.currentTarget.value); resetPage(); }} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Data final
            <input type="date" className={filterSelectClass()} value={dateTo} min={dateFrom || undefined} onChange={(event) => { setDateTo(event.currentTarget.value); resetPage(); }} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Status
            <select className={filterSelectClass()} value={statusFilter} onChange={(event) => { setStatusFilter(event.currentTarget.value as SelectFilter<OrderStatus>); resetPage(); }}>
              <option value="ALL">Todos os status</option>
              {allStatuses.map((status) => <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Recebimento
            <select className={filterSelectClass()} value={fulfillmentFilter} onChange={(event) => { setFulfillmentFilter(event.currentTarget.value as SelectFilter<FulfillmentType>); resetPage(); }}>
              <option value="ALL">Todos os tipos</option>
              {allFulfillmentTypes.map((type) => <option key={type} value={type}>{FULFILLMENT_LABELS[type]}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Pagamento
            <select className={filterSelectClass()} value={paymentFilter} onChange={(event) => { setPaymentFilter(event.currentTarget.value as SelectFilter<PaymentMethod>); resetPage(); }}>
              <option value="ALL">Todas as formas</option>
              {allPaymentMethods.map((method) => <option key={method} value={method}>{PAYMENT_METHOD_LABELS[method]}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Origem
            <select className={filterSelectClass()} value={originFilter} onChange={(event) => { setOriginFilter(event.currentTarget.value as SelectFilter<OrderOrigin>); resetPage(); }}>
              <option value="ALL">Todas as origens</option>
              {allOrigins.map((origin) => <option key={origin} value={origin}>{ORDER_ORIGIN_LABELS[origin]}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Unidade
            <select className={filterSelectClass()} value={unitFilter} onChange={(event) => { setUnitFilter(event.currentTarget.value); resetPage(); }}>
              <option value="ALL">Todas as unidades</option>
              {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Valor mínimo
            <input type="number" min="0" step="0.01" inputMode="decimal" className={filterSelectClass()} placeholder="R$ 0,00" value={minimumTotal} onChange={(event) => { setMinimumTotal(event.currentTarget.value); resetPage(); }} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-admin-text">
            Valor máximo
            <input type="number" min="0" step="0.01" inputMode="decimal" className={filterSelectClass()} placeholder="Sem limite" value={maximumTotal} onChange={(event) => { setMaximumTotal(event.currentTarget.value); resetPage(); }} />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-admin-text"><input type="checkbox" checked={delayedOnly} onChange={(event) => { setDelayedOnly(event.currentTarget.checked); resetPage(); }} className="h-4 w-4 accent-primary" />Somente atrasados</label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-admin-text"><input type="checkbox" checked={withNotesOnly} onChange={(event) => { setWithNotesOnly(event.currentTarget.checked); resetPage(); }} className="h-4 w-4 accent-primary" />Com observação</label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-admin-text"><input type="checkbox" checked={canceledOnly} onChange={(event) => { setCanceledOnly(event.currentTarget.checked); resetPage(); }} className="h-4 w-4 accent-primary" />Somente cancelados</label>
        </div>
      </section>

      {feedback ? <div className="rounded-lg border border-info/30 bg-info/10 px-4 py-3 text-sm text-info" role="status">{feedback}</div> : null}

      <section className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface" aria-labelledby="orders-table-heading">
        <header className="flex flex-col gap-3 border-b border-admin-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="orders-table-heading" className="font-semibold text-admin-text">Lista de pedidos</h2>
            <p className="mt-1 text-sm text-admin-muted">{formatNumber(filteredRows.length)} resultado(s)</p>
          </div>
          {selectedIds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2" role="status">
              <span className="text-sm font-semibold text-warning">{formatNumber(selectedIds.length)} selecionado(s)</span>
              <Button size="sm" onClick={advanceSelectedOrders}>Avançar quando permitido</Button>
              <Button size="sm" onClick={() => setSelectedIds([])}>Limpar seleção</Button>
            </div>
          ) : null}
        </header>

        {visibleRows.length === 0 ? (
          <div className="p-12 text-center"><h3 className="font-semibold text-admin-text">Nenhum pedido encontrado</h3><p className="mt-1 text-sm text-admin-muted">Ajuste os filtros para ampliar a consulta.</p></div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-[1180px] w-full border-collapse text-left text-sm">
                <caption className="sr-only">Pedidos filtrados</caption>
                <thead className="bg-admin-surface-muted text-xs uppercase tracking-wide text-admin-muted">
                  <tr>
                    <th className="w-12 px-4 py-3" scope="col"><input type="checkbox" className="h-4 w-4 accent-primary" checked={allVisibleSelected} onChange={toggleVisibleSelection} aria-label="Selecionar pedidos desta página" /></th>
                    <th className="px-4 py-3" scope="col">{renderSortButton("Pedido", "number")}</th>
                    <th className="px-4 py-3" scope="col">{renderSortButton("Data e hora", "createdAt")}</th>
                    <th className="px-4 py-3" scope="col">{renderSortButton("Cliente", "customer")}</th>
                    <th className="px-4 py-3" scope="col">Tipo</th>
                    <th className="px-4 py-3" scope="col">{renderSortButton("Status", "status")}</th>
                    <th className="px-4 py-3 text-right" scope="col">Itens</th>
                    <th className="px-4 py-3 text-right" scope="col">{renderSortButton("Total", "total")}</th>
                    <th className="px-4 py-3" scope="col">Pagamento</th>
                    <th className="px-4 py-3" scope="col">Origem</th>
                    <th className="px-4 py-3 text-right" scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-border">
                  {visibleRows.map(({ order, status }) => {
                    const delayed = isOrderDelayed(order, referenceTime, status);
                    return (
                      <tr key={order.id} className="align-middle hover:bg-admin-surface-muted">
                        <td className="px-4 py-3"><input type="checkbox" className="h-4 w-4 accent-primary" checked={selectedIds.includes(order.id)} onChange={() => toggleOrderSelection(order.id)} aria-label={`Selecionar pedido ${order.number}`} /></td>
                        <th className="px-4 py-3" scope="row"><Link href={`/admin/pedidos/${encodeURIComponent(order.id)}`} className="font-bold text-admin-text hover:underline">{order.number}</Link>{delayed ? <span className="mt-1 block text-xs font-semibold text-danger">Atrasado</span> : null}</th>
                        <td className="whitespace-nowrap px-4 py-3 text-admin-muted">{formatDateTime(order.createdAt)}</td>
                        <td className="px-4 py-3"><span className="font-medium text-admin-text">{order.customer.name}</span><span className="block text-xs text-admin-muted">{order.customer.phone}</span></td>
                        <td className="px-4 py-3 text-admin-muted">{FULFILLMENT_LABELS[order.fulfillmentType]}</td>
                        <td className="px-4 py-3"><OrderStatusBadge status={status} /><label className="mt-2 block"><span className="sr-only">Avançar status do pedido {order.number}</span><select className="min-h-9 max-w-[13rem] rounded-md border border-admin-border bg-admin-surface px-2 text-xs" value={status} onChange={(event) => updateOrderStatus(order, event.currentTarget.value as OrderStatus)}>{statusOptions(order, status).map((candidate) => <option key={candidate} value={candidate}>{ORDER_STATUS_LABELS[candidate]}</option>)}</select></label></td>
                        <td className="px-4 py-3 text-right tabular-nums">{formatNumber(order.items.reduce((sum, item) => sum + item.quantity, 0))}</td>
                        <td className="px-4 py-3 text-right font-bold tabular-nums">{formatCurrency(order.totals.total)}</td>
                        <td className="px-4 py-3 text-admin-muted">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</td>
                        <td className="px-4 py-3 text-admin-muted">{ORDER_ORIGIN_LABELS[order.origin]}</td>
                        <td className="px-4 py-3"><div className="flex justify-end gap-2"><Button size="sm" onClick={() => setQuickOrderId(order.id)}>Ver rápido</Button><Button size="sm" href={`/admin/pedidos/${encodeURIComponent(order.id)}`}>Detalhe</Button></div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-admin-border lg:hidden">
              {visibleRows.map(({ order, status }) => (
                <article key={order.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex min-h-10 items-center gap-2 text-sm font-semibold text-admin-muted"><input type="checkbox" className="h-4 w-4 accent-primary" checked={selectedIds.includes(order.id)} onChange={() => toggleOrderSelection(order.id)} />Selecionar</label>
                    <OrderStatusBadge status={status} />
                  </div>
                  <div className="mt-2 flex items-start justify-between gap-3"><div><h3 className="font-bold text-admin-text">Pedido {order.number}</h3><p className="mt-1 text-sm text-admin-muted">{order.customer.name} · {FULFILLMENT_LABELS[order.fulfillmentType]}</p></div><p className="font-bold">{formatCurrency(order.totals.total)}</p></div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-xs text-admin-muted">Data</dt><dd>{formatDateTime(order.createdAt)}</dd></div><div><dt className="text-xs text-admin-muted">Pagamento</dt><dd>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd></div><div><dt className="text-xs text-admin-muted">Origem</dt><dd>{ORDER_ORIGIN_LABELS[order.origin]}</dd></div><div><dt className="text-xs text-admin-muted">Itens</dt><dd>{formatNumber(order.items.reduce((sum, item) => sum + item.quantity, 0))}</dd></div></dl>
                  {isOrderDelayed(order, referenceTime, status) ? <p className="mt-3 text-sm font-bold text-danger">Pedido atrasado</p> : null}
                  <label className="mt-4 grid gap-1 text-xs font-semibold text-admin-muted">Avançar status<select className={filterSelectClass()} value={status} onChange={(event) => updateOrderStatus(order, event.currentTarget.value as OrderStatus)}>{statusOptions(order, status).map((candidate) => <option key={candidate} value={candidate}>{ORDER_STATUS_LABELS[candidate]}</option>)}</select></label>
                  <div className="mt-4 grid grid-cols-2 gap-2"><Button onClick={() => setQuickOrderId(order.id)}>Ver rápido</Button><Button href={`/admin/pedidos/${encodeURIComponent(order.id)}`} variant="primary">Detalhe</Button></div>
                </article>
              ))}
            </div>
          </>
        )}

        <footer className="flex flex-col gap-3 border-t border-admin-border px-4 py-3 text-sm text-admin-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{filteredRows.length === 0 ? "0 resultados" : `${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filteredRows.length)} de ${filteredRows.length}`}</p>
          <div className="flex items-center gap-2"><Button size="sm" disabled={safePage === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Anterior</Button><span aria-live="polite">Página {safePage} de {pageCount}</span><Button size="sm" disabled={safePage === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Próxima</Button></div>
        </footer>
      </section>

      {quickRow ? (
        <OrderQuickView
          order={quickRow}
          status={statusOverrides[quickRow.id] ?? quickRow.status}
          unitName={unitNames.get(quickRow.unitId) ?? quickRow.unitId}
          open
          onClose={() => setQuickOrderId(null)}
        />
      ) : null}
    </AdminPage>
  );
}
