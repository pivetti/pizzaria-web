import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ReportCharts } from "@/components/admin/reports/report-charts";
import { ReportControls } from "@/components/admin/reports/report-controls";
import { adminService } from "@/features/admin/services/admin-service";
import { createReportFilters } from "@/features/admin/utils/report";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Relatório de pagamentos" };

export default async function PaymentsReportPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const filters = createReportFilters(params);
  const [report, units, payments] = await Promise.all([
    adminService.getReport(filters),
    adminService.getUnits(),
    adminService.getPayments({ unitIds: filters.unitIds, range: filters.range, methods: filters.paymentMethods }),
  ]);
  return (
    <AdminPage eyebrow="Relatórios" title="Pagamentos" description="Participação por método, situação das transações e valores conciliados." metrics={[
      { label: "Transações", value: formatNumber(payments.length) },
      { label: "Pagas", value: formatNumber(payments.filter((payment) => payment.status === "PAID").length), tone: "success" },
      { label: "Pendentes", value: formatNumber(payments.filter((payment) => payment.status === "PENDING").length), tone: "warning" },
      { label: "Volume", value: formatCurrency(payments.reduce((sum, payment) => sum + payment.amount, 0)) },
    ]}>
      <DemoDataNotice />
      <ReportControls units={units.map((unit) => ({ id: unit.id, name: unit.name }))} initialFrom={filters.range.from.slice(0, 10)} initialTo={filters.range.to.slice(0, 10)} initialUnit={filters.unitIds?.[0] ?? "all"} initialFulfillment={filters.fulfillmentTypes?.[0] ?? "all"} initialStatus={filters.orderStatuses?.[0] ?? "all"} initialPayment={filters.paymentMethods?.[0] ?? "all"} summary={report.summary} />
      <ReportCharts charts={report.charts} ids={["payment-methods", "fulfillment", "revenue-by-day"]} />
    </AdminPage>
  );
}
