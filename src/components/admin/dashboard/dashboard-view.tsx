"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import {
  AccessibleBarChart,
  type BarChartDatum,
} from "./accessible-bar-chart";
import {
  AlertsPanel,
  type DashboardAlert,
} from "./alerts-panel";
import { DonutChart } from "./donut-chart";
import {
  MetricCard,
  type MetricTrendIntent,
} from "./metric-card";
import {
  OperationalOverview,
  type OperationalOverviewItem,
  type OperationalTone,
} from "./operational-overview";

export type DashboardPeriod =
  | "today"
  | "yesterday"
  | "last7Days"
  | "last30Days"
  | "thisMonth"
  | "custom";

export type DashboardMetricId =
  | "grossRevenue"
  | "netRevenue"
  | "orders"
  | "canceledOrders"
  | "averageTicket"
  | "servedCustomers"
  | "newCustomers"
  | "reservations"
  | "cancellationRate"
  | "conversionRate"
  | "averagePreparationTime"
  | "averageDeliveryTime";

export interface DashboardMetricValue {
  value: number;
  comparisonPercentage?: number;
  comparisonText?: string;
}

export type DashboardMetrics = Record<
  DashboardMetricId,
  DashboardMetricValue
>;

export type OperationalStatusId =
  | "newOrders"
  | "pendingConfirmation"
  | "preparing"
  | "ready"
  | "outForDelivery"
  | "pendingPayments"
  | "todayReservations"
  | "unavailableProducts"
  | "stockAlerts";

export type OperationalCounts = Record<OperationalStatusId, number>;

export interface DashboardCharts {
  revenueByDay: readonly BarChartDatum[];
  ordersByDay: readonly BarChartDatum[];
  ordersByHour: readonly BarChartDatum[];
  paymentMethods: readonly BarChartDatum[];
  fulfillmentTypes: readonly BarChartDatum[];
  topProducts: readonly BarChartDatum[];
  topCategories: readonly BarChartDatum[];
  cancellationsByReason: readonly BarChartDatum[];
  salesByUnit: readonly BarChartDatum[];
  customerMix: readonly BarChartDatum[];
}

export interface DashboardUnitOption {
  id: string;
  name: string;
}

export interface DashboardRecentOrder {
  id: string;
  number: string;
  createdAt?: string;
  createdAtLabel: string;
  customerName: string;
  fulfillmentTypeLabel: string;
  statusLabel: string;
  itemCount: number;
  total: number;
  paymentMethodLabel: string;
  originLabel: string;
  href?: string;
}

export interface DashboardViewProps {
  metrics: DashboardMetrics;
  operationalCounts: OperationalCounts;
  charts: DashboardCharts;
  alerts: readonly DashboardAlert[];
  units: readonly DashboardUnitOption[];
  recentOrders?: readonly DashboardRecentOrder[];
  recentOrdersSlot?: ReactNode;
  initialPeriod?: DashboardPeriod;
  initialUnitId?: string;
  initialStartDate?: string;
  initialEndDate?: string;
  lastUpdatedLabel?: string;
  title?: string;
  description?: string;
}

type MetricFormat = "currency" | "number" | "percent" | "minutes";

interface MetricDefinition {
  id: DashboardMetricId;
  label: string;
  format: MetricFormat;
  trendIntent: MetricTrendIntent;
  description?: string;
}

const periodOptions: ReadonlyArray<{
  value: DashboardPeriod;
  label: string;
}> = [
  { value: "today", label: "Hoje" },
  { value: "yesterday", label: "Ontem" },
  { value: "last7Days", label: "Últimos 7 dias" },
  { value: "last30Days", label: "Últimos 30 dias" },
  { value: "thisMonth", label: "Este mês" },
  { value: "custom", label: "Período personalizado" },
];

const metricDefinitions: readonly MetricDefinition[] = [
  {
    id: "grossRevenue",
    label: "Faturamento bruto",
    format: "currency",
    trendIntent: "positive-when-up",
  },
  {
    id: "netRevenue",
    label: "Faturamento líquido",
    format: "currency",
    trendIntent: "positive-when-up",
  },
  {
    id: "orders",
    label: "Pedidos realizados",
    format: "number",
    trendIntent: "positive-when-up",
  },
  {
    id: "canceledOrders",
    label: "Pedidos cancelados",
    format: "number",
    trendIntent: "negative-when-up",
  },
  {
    id: "averageTicket",
    label: "Ticket médio",
    format: "currency",
    trendIntent: "positive-when-up",
  },
  {
    id: "servedCustomers",
    label: "Clientes atendidos",
    format: "number",
    trendIntent: "positive-when-up",
  },
  {
    id: "newCustomers",
    label: "Novos clientes",
    format: "number",
    trendIntent: "positive-when-up",
  },
  {
    id: "reservations",
    label: "Reservas do período",
    format: "number",
    trendIntent: "positive-when-up",
  },
  {
    id: "cancellationRate",
    label: "Taxa de cancelamento",
    format: "percent",
    trendIntent: "negative-when-up",
  },
  {
    id: "conversionRate",
    label: "Taxa de conversão",
    format: "percent",
    trendIntent: "positive-when-up",
  },
  {
    id: "averagePreparationTime",
    label: "Tempo médio de preparo",
    format: "minutes",
    trendIntent: "negative-when-up",
  },
  {
    id: "averageDeliveryTime",
    label: "Tempo médio de entrega",
    format: "minutes",
    trendIntent: "negative-when-up",
  },
];

const operationalDefinitions: ReadonlyArray<{
  id: OperationalStatusId;
  label: string;
  statusText: string;
  tone: OperationalTone;
  href: string;
}> = [
  {
    id: "newOrders",
    label: "Novos pedidos",
    statusText: "Recebidos recentemente",
    tone: "info",
    href: "/admin/pedidos",
  },
  {
    id: "pendingConfirmation",
    label: "Aguardando confirmação",
    statusText: "Precisam de atendimento",
    tone: "warning",
    href: "/admin/pedidos",
  },
  {
    id: "preparing",
    label: "Em preparação",
    statusText: "Na fila da cozinha",
    tone: "info",
    href: "/admin/cozinha",
  },
  {
    id: "ready",
    label: "Prontos",
    statusText: "Aguardando retirada ou entrega",
    tone: "success",
    href: "/admin/cozinha",
  },
  {
    id: "outForDelivery",
    label: "Em entrega",
    statusText: "Pedidos em rota",
    tone: "info",
    href: "/admin/entregas",
  },
  {
    id: "pendingPayments",
    label: "Pagamentos pendentes",
    statusText: "Aguardando confirmação financeira",
    tone: "warning",
    href: "/admin/pagamentos",
  },
  {
    id: "todayReservations",
    label: "Reservas de hoje",
    statusText: "Programadas para a unidade",
    tone: "neutral",
    href: "/admin/reservas",
  },
  {
    id: "unavailableProducts",
    label: "Produtos indisponíveis",
    statusText: "Fora do cardápio no momento",
    tone: "critical",
    href: "/admin/cardapio/disponibilidade",
  },
  {
    id: "stockAlerts",
    label: "Alertas de estoque",
    statusText: "Itens abaixo do nível esperado",
    tone: "warning",
    href: "/admin/estoque/alertas",
  },
];

function formatMetricValue(value: number, format: MetricFormat) {
  if (format === "currency") {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  }

  if (format === "percent") {
    return `${new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: 1,
    }).format(value)}%`;
  }

  if (format === "minutes") {
    return `${new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: 1,
    }).format(value)} min`;
  }

  return new Intl.NumberFormat("pt-BR").format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function head(data: readonly BarChartDatum[], limit: number) {
  return data.slice(0, limit);
}

function tail(data: readonly BarChartDatum[], limit: number) {
  return data.slice(Math.max(data.length - limit, 0));
}

function getOrderStatusClassName(label: string) {
  const normalizedLabel = label.toLocaleLowerCase("pt-BR");

  if (normalizedLabel.includes("cancel")) {
    return "border-danger/30 bg-danger/10 text-danger";
  }

  if (
    normalizedLabel.includes("conclu") ||
    normalizedLabel.includes("pronto") ||
    normalizedLabel.includes("entreg")
  ) {
    return "border-success/30 bg-success/10 text-success";
  }

  if (
    normalizedLabel.includes("rota") ||
    normalizedLabel.includes("saiu") ||
    normalizedLabel.includes("confirm")
  ) {
    return "border-info/30 bg-info/10 text-info";
  }

  if (
    normalizedLabel.includes("aguard") ||
    normalizedLabel.includes("prepar") ||
    normalizedLabel.includes("pend")
  ) {
    return "border-warning/30 bg-warning/10 text-warning";
  }

  return "border-admin-border bg-admin-surface-muted text-admin-muted";
}

function RecentOrders({
  orders,
}: {
  orders: readonly DashboardRecentOrder[];
}) {
  if (orders.length === 0) {
    return (
      <p className="mt-4 rounded-xl bg-admin-surface-muted p-6 text-center text-sm text-admin-muted">
        Nenhum pedido encontrado para o período selecionado.
      </p>
    );
  }

  return (
    <>
      <div className="mt-4 hidden xl:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Pedidos recentes</caption>
          <thead className="border-y border-admin-border bg-admin-surface-muted text-xs uppercase tracking-wide text-admin-muted">
            <tr>
              <th className="px-3 py-3 font-semibold" scope="col">Pedido</th>
              <th className="px-3 py-3 font-semibold" scope="col">Data e hora</th>
              <th className="px-3 py-3 font-semibold" scope="col">Cliente</th>
              <th className="px-3 py-3 font-semibold" scope="col">Tipo</th>
              <th className="px-3 py-3 font-semibold" scope="col">Status</th>
              <th className="px-3 py-3 text-right font-semibold" scope="col">Itens</th>
              <th className="px-3 py-3 text-right font-semibold" scope="col">Total</th>
              <th className="px-3 py-3 font-semibold" scope="col">Pagamento</th>
              <th className="px-3 py-3 font-semibold" scope="col">Origem</th>
              <th className="px-3 py-3 text-right font-semibold" scope="col">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border">
            {orders.map((order) => (
              <tr key={order.id} className="align-middle hover:bg-admin-surface-muted/70">
                <th className="px-3 py-3 font-bold text-admin-text" scope="row">
                  {order.number}
                </th>
                <td className="px-3 py-3 text-admin-muted">
                  <time dateTime={order.createdAt}>{order.createdAtLabel}</time>
                </td>
                <td className="px-3 py-3 font-medium text-admin-text">{order.customerName}</td>
                <td className="px-3 py-3 text-admin-muted">{order.fulfillmentTypeLabel}</td>
                <td className="px-3 py-3">
                  <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getOrderStatusClassName(order.statusLabel)}`}>
                    {order.statusLabel}
                  </span>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-admin-muted">
                  {new Intl.NumberFormat("pt-BR").format(order.itemCount)}
                </td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums text-admin-text">
                  {formatCurrency(order.total)}
                </td>
                <td className="px-3 py-3 text-admin-muted">{order.paymentMethodLabel}</td>
                <td className="px-3 py-3 text-admin-muted">{order.originLabel}</td>
                <td className="px-3 py-3 text-right">
                  <Link
                    href={order.href ?? `/admin/pedidos/${encodeURIComponent(order.id)}`}
                    className="inline-flex min-h-11 items-center font-semibold text-primary underline decoration-primary decoration-2 underline-offset-4 hover:text-primary-hover"
                  >
                    Visualizar
                    <span className="sr-only"> pedido {order.number}</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 space-y-3 xl:hidden">
        {orders.map((order) => (
          <li key={order.id} className="rounded-xl border border-admin-border bg-admin-surface-muted p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-admin-text">Pedido {order.number}</p>
                <time className="text-xs text-admin-muted" dateTime={order.createdAt}>
                  {order.createdAtLabel}
                </time>
              </div>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getOrderStatusClassName(order.statusLabel)}`}>
                {order.statusLabel}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-admin-muted">Cliente</dt>
                <dd className="mt-0.5 font-medium text-admin-text">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-admin-muted">Recebimento</dt>
                <dd className="mt-0.5 text-admin-muted">{order.fulfillmentTypeLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-admin-muted">Itens</dt>
                <dd className="mt-0.5 text-admin-muted">{order.itemCount}</dd>
              </div>
              <div>
                <dt className="text-xs text-admin-muted">Total</dt>
                <dd className="mt-0.5 font-bold text-admin-text">{formatCurrency(order.total)}</dd>
              </div>
              <div>
                <dt className="text-xs text-admin-muted">Pagamento</dt>
                <dd className="mt-0.5 text-admin-muted">{order.paymentMethodLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-admin-muted">Origem</dt>
                <dd className="mt-0.5 text-admin-muted">{order.originLabel}</dd>
              </div>
            </dl>
            <Link
              href={order.href ?? `/admin/pedidos/${encodeURIComponent(order.id)}`}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-admin-border bg-admin-surface-elevated px-4 text-sm font-semibold text-admin-text hover:border-primary/50 hover:text-primary"
            >
              Visualizar pedido
              <span className="sr-only"> {order.number}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function DashboardView({
  metrics,
  operationalCounts,
  charts,
  alerts,
  units,
  recentOrders = [],
  recentOrdersSlot,
  initialPeriod = "today",
  initialUnitId = "all",
  initialStartDate = "",
  initialEndDate = "",
  lastUpdatedLabel,
  title = "Visão geral",
  description = "Acompanhe vendas, atendimento e o ritmo atual da operação.",
}: DashboardViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [period, setPeriod] = useState<DashboardPeriod>(initialPeriod);
  const [unitId, setUnitId] = useState(initialUnitId);
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [dateError, setDateError] = useState<string | null>(null);

  function updateUrl(filters: {
    period: DashboardPeriod;
    unitId: string;
    startDate?: string;
    endDate?: string;
  }) {
    const params = new URLSearchParams(window.location.search);
    params.set("period", filters.period);

    if (filters.unitId === "all") {
      params.delete("unit");
    } else {
      params.set("unit", filters.unitId);
    }

    if (filters.period === "custom" && filters.startDate && filters.endDate) {
      params.set("from", filters.startDate);
      params.set("to", filters.endDate);
    } else {
      params.delete("from");
      params.delete("to");
    }

    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  function handlePeriodChange(nextPeriod: DashboardPeriod) {
    setPeriod(nextPeriod);
    setDateError(null);

    if (nextPeriod !== "custom") {
      updateUrl({ period: nextPeriod, unitId });
    }
  }

  function handleUnitChange(nextUnitId: string) {
    setUnitId(nextUnitId);
    updateUrl({
      period,
      unitId: nextUnitId,
      startDate,
      endDate,
    });
  }

  function handleCustomPeriodSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!startDate || !endDate) {
      setDateError("Informe as datas inicial e final.");
      return;
    }

    if (startDate > endDate) {
      setDateError("A data inicial deve ser anterior ou igual à data final.");
      return;
    }

    setDateError(null);
    updateUrl({ period: "custom", unitId, startDate, endDate });
  }

  const operationalItems: OperationalOverviewItem[] = operationalDefinitions.map(
    (definition) => ({
      ...definition,
      count: operationalCounts[definition.id],
    }),
  );

  return (
    <div className="mx-auto min-w-0 w-full max-w-[1600px] space-y-8" aria-busy={isPending}>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Dashboard administrativo
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-admin-text sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-admin-muted sm:text-base">
            {description}
          </p>
        </div>
        {lastUpdatedLabel ? (
          <p className="rounded-full border border-admin-border bg-admin-surface px-3 py-2 text-xs text-admin-muted">
            Atualizado {lastUpdatedLabel}
          </p>
        ) : null}
      </header>

      <section
        className="rounded-2xl border border-admin-border bg-admin-surface p-4 sm:p-5"
        aria-labelledby="dashboard-filters-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="dashboard-filters-heading" className="font-bold text-admin-text">
            Filtros do dashboard
          </h2>
          <p className="min-h-5 text-xs text-admin-muted" aria-live="polite">
            {isPending ? "Atualizando indicadores…" : "Indicadores atualizados"}
          </p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold text-admin-text">
            Período
            <select
              className="min-h-11 w-full rounded-xl border border-admin-border bg-admin-surface-elevated px-3 font-normal text-admin-text outline-none focus:border-primary"
              value={period}
              onChange={(event) =>
                handlePeriodChange(event.currentTarget.value as DashboardPeriod)
              }
              disabled={isPending}
            >
              {periodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-admin-text">
            Unidade
            <select
              className="min-h-11 w-full rounded-xl border border-admin-border bg-admin-surface-elevated px-3 font-normal text-admin-text outline-none focus:border-primary"
              value={unitId}
              onChange={(event) => handleUnitChange(event.currentTarget.value)}
              disabled={isPending}
            >
              <option value="all">Todas as unidades</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {period === "custom" ? (
          <form
            className="mt-4 rounded-xl border border-admin-border bg-admin-surface-muted p-4"
            onSubmit={handleCustomPeriodSubmit}
          >
            <fieldset>
              <legend className="text-sm font-bold text-admin-text">
                Período personalizado
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label className="grid gap-1.5 text-sm font-medium text-admin-muted">
                  Data inicial
                  <input
                    className="min-h-11 rounded-xl border border-admin-border bg-admin-surface-elevated px-3 text-admin-text outline-none focus:border-primary"
                    type="date"
                    value={startDate}
                    max={endDate || undefined}
                    onChange={(event) => {
                      setStartDate(event.currentTarget.value);
                      setDateError(null);
                    }}
                    aria-invalid={dateError ? true : undefined}
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium text-admin-muted">
                  Data final
                  <input
                    className="min-h-11 rounded-xl border border-admin-border bg-admin-surface-elevated px-3 text-admin-text outline-none focus:border-primary"
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(event) => {
                      setEndDate(event.currentTarget.value);
                      setDateError(null);
                    }}
                    aria-invalid={dateError ? true : undefined}
                  />
                </label>
                <button
                  className="min-h-11 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
                  type="submit"
                  disabled={isPending}
                >
                  Aplicar período
                </button>
              </div>
              {dateError ? (
                <p className="mt-2 text-sm font-medium text-danger" role="alert">
                  {dateError}
                </p>
              ) : null}
            </fieldset>
          </form>
        ) : null}
      </section>

      <section aria-labelledby="dashboard-metrics-heading">
        <div>
          <h2 id="dashboard-metrics-heading" className="text-lg font-bold text-admin-text">
            Indicadores principais
          </h2>
          <p className="mt-1 text-sm leading-6 text-admin-muted">
            Comparação com o período imediatamente anterior.
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {metricDefinitions.map((definition) => {
            const metric = metrics[definition.id];

            return (
              <MetricCard
                key={definition.id}
                label={definition.label}
                value={formatMetricValue(metric.value, definition.format)}
                comparisonPercentage={metric.comparisonPercentage}
                comparisonText={metric.comparisonText}
                trendIntent={definition.trendIntent}
                description={definition.description}
              />
            );
          })}
        </div>
      </section>

      <OperationalOverview items={operationalItems} />

      <section aria-labelledby="dashboard-charts-heading">
        <div>
          <h2 id="dashboard-charts-heading" className="text-lg font-bold text-admin-text">
            Desempenho do período
          </h2>
          <p className="mt-1 text-sm leading-6 text-admin-muted">
            Leituras resumidas de vendas, pedidos, produtos e clientes.
          </p>
        </div>
        <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-2">
          <AccessibleBarChart
            title="Faturamento por dia"
            description="Receita bruta registrada em cada dia."
            data={tail(charts.revenueByDay, 8)}
            valueFormat="currency"
          />
          <AccessibleBarChart
            title="Pedidos por dia"
            description="Quantidade de pedidos realizados por dia."
            data={tail(charts.ordersByDay, 8)}
          />
          <AccessibleBarChart
            title="Pedidos por horário"
            description="Faixas de horário com maior volume de pedidos."
            data={head(charts.ordersByHour, 8)}
            color="var(--admin-chart-secondary)"
          />
          <DonutChart
            title="Formas de pagamento"
            description="Participação de cada método no período."
            data={head(charts.paymentMethods, 6)}
          />
          <DonutChart
            title="Delivery x retirada"
            description="Distribuição por tipo de recebimento."
            data={head(charts.fulfillmentTypes, 4)}
          />
          <AccessibleBarChart
            title="Produtos mais vendidos"
            description="Produtos com maior quantidade vendida."
            data={head(charts.topProducts, 7)}
            color="var(--admin-chart-primary)"
          />
          <AccessibleBarChart
            title="Categorias mais vendidas"
            description="Volume de itens vendidos em cada categoria."
            data={head(charts.topCategories, 7)}
            color="var(--admin-chart-tertiary)"
          />
          <AccessibleBarChart
            title="Cancelamentos por motivo"
            description="Motivos informados nos pedidos cancelados."
            data={head(charts.cancellationsByReason, 7)}
            color="var(--danger)"
          />
          <AccessibleBarChart
            title="Vendas por unidade"
            description="Receita bruta comparada entre unidades."
            data={head(charts.salesByUnit, 7)}
            valueFormat="currency"
            color="var(--admin-chart-secondary)"
          />
          <DonutChart
            title="Clientes novos x recorrentes"
            description="Participação de novos clientes e clientes que retornaram."
            data={head(charts.customerMix, 4)}
          />
        </div>
      </section>

      <div className="grid min-w-0 gap-4 2xl:grid-cols-[minmax(20rem,0.8fr)_minmax(0,1.2fr)]">
        <AlertsPanel
          alerts={alerts}
          viewAllHref="/admin/notificacoes"
        />

        <section
          className="min-w-0 rounded-2xl border border-admin-border bg-admin-surface p-5"
          aria-labelledby="recent-orders-heading"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="recent-orders-heading" className="text-lg font-bold text-admin-text">
                Pedidos recentes
              </h2>
              <p className="mt-1 text-sm leading-6 text-admin-muted">
                Últimos pedidos do período e da unidade selecionados.
              </p>
            </div>
            <Link
              href="/admin/pedidos"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-admin-muted hover:text-primary"
            >
              Ver todos os pedidos
            </Link>
          </div>
          {recentOrdersSlot ?? <RecentOrders orders={recentOrders} />}
        </section>
      </div>
    </div>
  );
}
