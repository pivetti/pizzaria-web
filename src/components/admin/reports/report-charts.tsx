import { AccessibleBarChart } from "@/components/admin/dashboard/accessible-bar-chart";
import { DonutChart } from "@/components/admin/dashboard/donut-chart";
import type { DashboardChart } from "@/features/admin/types";

export function ReportCharts({ charts, ids }: { charts: ReadonlyArray<DashboardChart>; ids: ReadonlyArray<string> }) {
  const selected = ids.map((id) => charts.find((chart) => chart.id === id)).filter((chart): chart is DashboardChart => Boolean(chart));
  return <section className="grid min-w-0 gap-4 lg:grid-cols-2" aria-label="Gráficos do relatório">{selected.map((chart) => {
    const data = chart.series[0]?.points.map((point) => ({ label: point.label, value: point.value })) ?? [];
    const format = chart.valueFormat === "CURRENCY" ? "currency" : chart.valueFormat === "PERCENTAGE" ? "percent" : "number";
    const color = chart.id === "cancellations"
      ? "var(--danger)"
      : chart.id === "orders-by-day" || chart.id === "orders-by-hour" || chart.id === "sales-by-unit"
        ? "var(--admin-chart-secondary)"
        : "var(--admin-chart-primary)";
    return chart.kind === "DONUT" ? <DonutChart key={chart.id} title={chart.title} description={chart.description} data={data} /> : <AccessibleBarChart key={chart.id} title={chart.title} description={chart.description} data={data} valueFormat={format} color={color} />;
  })}</section>;
}
