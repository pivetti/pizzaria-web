import { DashboardView, type DashboardCharts, type DashboardMetrics, type DashboardPeriod, type OperationalCounts } from "@/components/admin/dashboard/dashboard-view";
import { adminService } from "@/features/admin/services/admin-service";
import type { DashboardChart, DashboardMetricKey, DashboardPeriod as DomainDashboardPeriod } from "@/features/admin/types";
import { FULFILLMENT_LABELS, formatDateTime, getStatusLabel, ORDER_ORIGIN_LABELS, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Visão geral" };

const periodMap: Record<DashboardPeriod, DomainDashboardPeriod> = {
  today: "TODAY",
  yesterday: "YESTERDAY",
  last7Days: "LAST_7_DAYS",
  last30Days: "LAST_30_DAYS",
  thisMonth: "THIS_MONTH",
  custom: "CUSTOM",
};

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const period = parsePeriod(params.period);
  const unitId = single(params.unit) ?? "all";
  const startDate = single(params.from) ?? "";
  const endDate = single(params.to) ?? "";
  const customRange = period === "custom" && startDate && endDate
    ? { from: `${startDate}T00:00:00-03:00`, to: `${endDate}T23:59:59-03:00` }
    : undefined;
  const [snapshot, units] = await Promise.all([
    adminService.getDashboard({
      period: periodMap[period],
      unitIds: unitId === "all" ? undefined : [unitId],
      customRange,
    }),
    adminService.getUnits(),
  ]);

  return (
    <DashboardView
      key={`${period}:${unitId}:${startDate}:${endDate}`}
      metrics={mapMetrics(snapshot.metrics)}
      operationalCounts={mapOperationalCounts(snapshot.operationalStatuses)}
      charts={mapCharts(snapshot.charts)}
      alerts={snapshot.alerts.map((alert) => ({
        id: alert.id,
        title: alert.title,
        description: alert.description,
        priority: alert.priority,
        occurredAt: alert.createdAt,
        occurredAtLabel: formatDateTime(alert.createdAt),
        href: alert.relatedEntity?.href,
      }))}
      units={units.map((unit) => ({ id: unit.id, name: unit.name }))}
      recentOrders={snapshot.recentOrders.map((order) => ({
        id: order.id,
        number: order.number,
        createdAt: order.createdAt,
        createdAtLabel: formatDateTime(order.createdAt),
        customerName: order.customer.name,
        fulfillmentTypeLabel: getStatusLabel(FULFILLMENT_LABELS, order.fulfillmentType),
        statusLabel: getStatusLabel(ORDER_STATUS_LABELS, order.status),
        itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
        total: order.totals.total,
        paymentMethodLabel: getStatusLabel(PAYMENT_METHOD_LABELS, order.paymentMethod),
        originLabel: getStatusLabel(ORDER_ORIGIN_LABELS, order.origin),
        href: `/admin/pedidos/${order.id}`,
      }))}
      initialPeriod={period}
      initialUnitId={unitId}
      initialStartDate={startDate}
      initialEndDate={endDate}
      lastUpdatedLabel={formatDateTime(snapshot.generatedAt)}
      description="Acompanhe faturamento, pedidos, reservas e alertas da operação. Todos os números desta etapa são demonstrativos."
    />
  );
}

function mapMetrics(metrics: Awaited<ReturnType<typeof adminService.getDashboard>>["metrics"]): DashboardMetrics {
  const metric = (key: DashboardMetricKey) => metrics.find((item) => item.key === key);
  const value = (key: DashboardMetricKey) => {
    const item = metric(key);
    return { value: item?.value ?? 0, comparisonPercentage: item?.comparison.percentage, comparisonText: item?.comparison.accessibleText };
  };
  return {
    grossRevenue: value("GROSS_REVENUE"),
    netRevenue: value("NET_REVENUE"),
    orders: value("ORDERS"),
    canceledOrders: value("CANCELED_ORDERS"),
    averageTicket: value("AVERAGE_TICKET"),
    servedCustomers: value("CUSTOMERS"),
    newCustomers: value("NEW_CUSTOMERS"),
    reservations: value("RESERVATIONS"),
    cancellationRate: value("CANCELLATION_RATE"),
    conversionRate: value("CONVERSION_RATE"),
    averagePreparationTime: value("AVERAGE_PREPARATION_TIME"),
    averageDeliveryTime: value("AVERAGE_DELIVERY_TIME"),
  };
}

function mapOperationalCounts(statuses: Awaited<ReturnType<typeof adminService.getDashboard>>["operationalStatuses"]): OperationalCounts {
  const count = (id: string) => statuses.find((status) => status.id === id)?.value ?? 0;
  return {
    newOrders: count("new-orders"),
    pendingConfirmation: count("pending-confirmation"),
    preparing: count("preparing"),
    ready: count("ready"),
    outForDelivery: count("out-for-delivery"),
    pendingPayments: count("pending-payments"),
    todayReservations: count("today-reservations"),
    unavailableProducts: count("unavailable-products"),
    stockAlerts: count("stock-alerts"),
  };
}

function mapCharts(charts: ReadonlyArray<DashboardChart>): DashboardCharts {
  const points = (id: string) => charts.find((chart) => chart.id === id)?.series[0]?.points.map((point) => ({ label: point.label, value: point.value })) ?? [];
  return {
    revenueByDay: points("revenue-by-day"),
    ordersByDay: points("orders-by-day"),
    ordersByHour: points("orders-by-hour"),
    paymentMethods: points("payment-methods"),
    fulfillmentTypes: points("fulfillment"),
    topProducts: points("top-products"),
    topCategories: points("top-categories"),
    cancellationsByReason: points("cancellations"),
    salesByUnit: points("sales-by-unit"),
    customerMix: points("customer-profile"),
  };
}

function single(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value; }

function parsePeriod(value: string | string[] | undefined): DashboardPeriod {
  const current = single(value);
  return current === "yesterday" || current === "last7Days" || current === "last30Days" || current === "thisMonth" || current === "custom" ? current : "today";
}
