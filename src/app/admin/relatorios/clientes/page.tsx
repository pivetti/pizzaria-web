import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ReportCharts } from "@/components/admin/reports/report-charts";
import { ReportControls } from "@/components/admin/reports/report-controls";
import { adminService } from "@/features/admin/services/admin-service";
import { createReportFilters } from "@/features/admin/utils/report";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Relatório de clientes" };

export default async function CustomersReportPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const filters = createReportFilters(params);
  const [report, units, allCustomers] = await Promise.all([adminService.getReport(filters), adminService.getUnits(), adminService.getCustomers()]);
  const customers = allCustomers.filter((customer) => customer.lastOrderAt && customer.lastOrderAt >= filters.range.from && customer.lastOrderAt <= filters.range.to);
  const recurring = customers.filter((customer) => customer.orderCount > 1).length;
  return (
    <AdminPage eyebrow="Relatórios" title="Clientes" description="Novos, recorrentes, recompra e valor gerado por relacionamento." metrics={[
      { label: "Clientes", value: formatNumber(customers.length) },
      { label: "Recorrentes", value: formatNumber(recurring), tone: "success" },
      { label: "Novos", value: formatNumber(customers.length - recurring) },
      { label: "Total gasto", value: formatCurrency(customers.reduce((sum, customer) => sum + customer.totalSpent, 0)) },
    ]}>
      <DemoDataNotice />
      <ReportControls units={units.map((unit) => ({ id: unit.id, name: unit.name }))} initialFrom={filters.range.from.slice(0, 10)} initialTo={filters.range.to.slice(0, 10)} initialUnit={filters.unitIds?.[0] ?? "all"} initialFulfillment={filters.fulfillmentTypes?.[0] ?? "all"} initialStatus={filters.orderStatuses?.[0] ?? "all"} initialPayment={filters.paymentMethods?.[0] ?? "all"} summary={report.summary} />
      <ReportCharts charts={report.charts} ids={["customer-profile", "orders-by-hour"]} />
    </AdminPage>
  );
}
