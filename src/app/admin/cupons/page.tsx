import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { COUPON_STATUS_LABELS, COUPON_TYPE_LABELS, formatCurrency, formatDateTime, formatNumber, formatPercentage, getStatusLabel } from "@/features/admin/utils/format";

export const metadata = { title: "Cupons e promoções" };

export default async function CouponsPage() {
  const coupons = await adminService.getCoupons();
  const active = coupons.filter((coupon) => coupon.status === "ACTIVE").length;
  const discounts = coupons.reduce((total, coupon) => total + coupon.discountGranted, 0);
  const revenue = coupons.reduce((total, coupon) => total + coupon.generatedRevenue, 0);
  return (
    <AdminPage eyebrow="Gestão" title="Cupons e promoções" description="Gerencie regras promocionais, limites de uso, escopo e validade por unidade." metrics={[
      { label: "Cupons ativos", value: formatNumber(active), tone: "primary" },
      { label: "Usos registrados", value: formatNumber(coupons.reduce((sum, coupon) => sum + coupon.usageCount, 0)) },
      { label: "Desconto concedido", value: formatCurrency(discounts), tone: "warning" },
      { label: "Faturamento gerado", value: formatCurrency(revenue), tone: "success" },
    ]}>
      <DemoDataNotice />
      <ResourceList caption="Cupons cadastrados" searchPlaceholder="Buscar código ou descrição" filterField="status" filterLabel="Todos os status" fields={[
        { key: "code", label: "Código" }, { key: "description", label: "Descrição" }, { key: "type", label: "Tipo" }, { key: "benefit", label: "Benefício" }, { key: "minimum", label: "Pedido mínimo" }, { key: "maximum", label: "Desconto máximo" }, { key: "uses", label: "Usos" }, { key: "perCustomer", label: "Limite por cliente" }, { key: "discount", label: "Desconto concedido" }, { key: "revenue", label: "Faturamento gerado" }, { key: "validity", label: "Validade" }, { key: "status", label: "Status", format: "status" },
      ]} records={coupons.map((coupon) => ({ id: coupon.id, values: { code: coupon.code, description: coupon.description, type: getStatusLabel(COUPON_TYPE_LABELS, coupon.type), benefit: coupon.type === "PERCENTAGE" ? formatPercentage(coupon.value) : coupon.type === "FIXED_AMOUNT" ? formatCurrency(coupon.value) : "Entrega grátis", minimum: formatCurrency(coupon.minimumOrder), maximum: coupon.maximumDiscount === undefined ? "Sem limite" : formatCurrency(coupon.maximumDiscount), uses: `${formatNumber(coupon.usageCount)}${coupon.totalUsageLimit ? ` / ${formatNumber(coupon.totalUsageLimit)}` : ""}`, perCustomer: coupon.usageLimitPerCustomer === undefined ? "Sem limite" : formatNumber(coupon.usageLimitPerCustomer), discount: formatCurrency(coupon.discountGranted), revenue: formatCurrency(coupon.generatedRevenue), validity: `${formatDateTime(coupon.startsAt)} a ${formatDateTime(coupon.endsAt)}`, status: getStatusLabel(COUPON_STATUS_LABELS, coupon.status) } }))} />
    </AdminPage>
  );
}
