import { AccessibleBarChart } from "@/components/admin/dashboard/accessible-bar-chart";
import { DonutChart } from "@/components/admin/dashboard/donut-chart";
import type { DashboardChart } from "@/features/admin/types";

export function ReportCharts({ charts, ids }: { charts: ReadonlyArray<DashboardChart>; ids: ReadonlyArray<string> }) {
  const selected = ids.map((id) => charts.find((chart) => chart.id === id)).filter((chart): chart is DashboardChart => Boolean(chart));
  return <section className="grid min-w-0 gap-4 lg:grid-cols-2" aria-label="Gráficos do relatório">{selected.map((chart) => {
    const data = chart.series[0]?.points.map((point) => ({ label: point.label, value: point.value })) ?? [];
    const format = chart.valueFormat === "CURRENCY" ? "currency" : chart.valueFormat === "PERCENTAGE" ? "percent" : "number";
    return chart.kind === "DONUT" ? <DonutChart key={chart.id} title={chart.title} description={chart.description} data={data} /> : <AccessibleBarChart key={chart.id} title={chart.title} description={chart.description} data={data} valueFormat={format} color={chart.series[0]?.color} />;
  })}</section>;
}

