import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ReportCharts } from "@/components/admin/reports/report-charts";
import { ReportControls } from "@/components/admin/reports/report-controls";
import { adminService } from "@/features/admin/services/admin-service";
import { createReportFilters } from "@/features/admin/utils/report";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Relatório de produtos" };

export default async function ProductsReportPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const filters = createReportFilters(params);
  const [report, units, allProducts, categories] = await Promise.all([
    adminService.getReport(filters),
    adminService.getUnits(),
    adminService.getProducts(),
    adminService.getCategories(),
  ]);
  const products = allProducts.filter((product) => {
    if (filters.categoryIds?.length && !filters.categoryIds.includes(product.categoryId)) return false;
    if (filters.productIds?.length && !filters.productIds.includes(product.id)) return false;
    return true;
  });
  return (
    <AdminPage eyebrow="Relatórios" title="Produtos e categorias" description="Ranking de itens e categorias para apoiar decisões de cardápio." metrics={[
      { label: "Produtos ativos", value: formatNumber(products.filter((product) => product.active).length), tone: "primary" },
      { label: "Categorias", value: formatNumber(filters.categoryIds?.length ?? categories.length) },
      { label: "Faturamento", value: formatCurrency(report.summary.grossRevenue) },
      { label: "Ticket médio", value: formatCurrency(report.summary.averageTicket) },
    ]}>
      <DemoDataNotice />
      <ReportControls units={units.map((unit) => ({ id: unit.id, name: unit.name }))} categories={categories.map((category) => ({ id: category.id, name: category.name }))} products={allProducts.map((product) => ({ id: product.id, name: product.name }))} initialFrom={filters.range.from.slice(0, 10)} initialTo={filters.range.to.slice(0, 10)} initialUnit={filters.unitIds?.[0] ?? "all"} initialFulfillment={filters.fulfillmentTypes?.[0] ?? "all"} initialStatus={filters.orderStatuses?.[0] ?? "all"} initialPayment={filters.paymentMethods?.[0] ?? "all"} initialCategory={filters.categoryIds?.[0] ?? "all"} initialProduct={filters.productIds?.[0] ?? "all"} summary={report.summary} />
      <ReportCharts charts={report.charts} ids={["top-products", "top-categories"]} />
    </AdminPage>
  );
}
