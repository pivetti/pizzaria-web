import Link from "next/link";
import { AdminPage, AdminSection, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ReportCharts } from "@/components/admin/reports/report-charts";
import { ReportControls } from "@/components/admin/reports/report-controls";
import { adminService } from "@/features/admin/services/admin-service";
import { createReportFilters } from "@/features/admin/utils/report";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Relatórios" };

const reports = [
  ["Vendas por período", "/admin/relatorios/vendas"], ["Vendas por unidade", "/admin/relatorios/vendas"], ["Vendas por categoria", "/admin/relatorios/produtos"], ["Produtos mais vendidos", "/admin/relatorios/produtos"], ["Produtos menos vendidos", "/admin/relatorios/produtos"], ["Ticket médio", "/admin/relatorios/vendas"], ["Horários de maior movimento", "/admin/relatorios/vendas"], ["Cancelamentos", "/admin/relatorios/vendas"], ["Formas de pagamento", "/admin/relatorios/pagamentos"], ["Clientes novos", "/admin/relatorios/clientes"], ["Clientes recorrentes", "/admin/relatorios/clientes"], ["Taxa de recompra", "/admin/relatorios/clientes"], ["Descontos concedidos", "/admin/relatorios/vendas"], ["Cupons utilizados", "/admin/cupons"], ["Taxas de entrega", "/admin/relatorios/vendas"], ["Reservas", "/admin/reservas"], ["Estoque", "/admin/estoque"], ["Tempo médio de preparo", "/admin/cozinha"], ["Tempo médio de entrega", "/admin/entregas"],
] as const;

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const filters = createReportFilters(params);
  const [report, units, categories, products] = await Promise.all([adminService.getReport(filters), adminService.getUnits(), adminService.getCategories(), adminService.getProducts()]);
  return <AdminPage eyebrow="Empresa" title="Central de relatórios" description="Explore indicadores operacionais e financeiros com filtros por período e unidade." metrics={[
    { label: "Faturamento bruto", value: formatCurrency(report.summary.grossRevenue), tone: "success" }, { label: "Faturamento líquido", value: formatCurrency(report.summary.netRevenue) }, { label: "Pedidos", value: formatNumber(report.summary.totalOrders) }, { label: "Ticket médio", value: formatCurrency(report.summary.averageTicket) },
  ]}><DemoDataNotice /><ReportControls units={units.map((unit) => ({ id: unit.id, name: unit.name }))} categories={categories.map((item) => ({ id: item.id, name: item.name }))} products={products.map((item) => ({ id: item.id, name: item.name }))} initialFrom={filters.range.from.slice(0, 10)} initialTo={filters.range.to.slice(0, 10)} initialUnit={filters.unitIds?.[0] ?? "all"} initialFulfillment={filters.fulfillmentTypes?.[0] ?? "all"} initialStatus={filters.orderStatuses?.[0] ?? "all"} initialPayment={filters.paymentMethods?.[0] ?? "all"} initialCategory={filters.categoryIds?.[0] ?? "all"} initialProduct={filters.productIds?.[0] ?? "all"} summary={report.summary} /><ReportCharts charts={report.charts} ids={["revenue-by-day", "orders-by-hour", "payment-methods", "customer-profile"]} /><AdminSection title="Relatórios disponíveis" description="19 visões previstas para a operação completa."><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{reports.map(([label, href], index) => <Link key={`${label}-${index}`} href={href} className="flex min-h-14 items-center justify-between rounded-lg border border-admin-border px-4 text-sm font-semibold text-admin-text hover:border-primary hover:bg-primary/10"><span>{index + 1}. {label}</span><span aria-hidden="true">→</span></Link>)}</div></AdminSection></AdminPage>;
}
