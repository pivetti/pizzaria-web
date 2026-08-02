import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { PaymentOperations } from "@/components/admin/payments/payment-operations";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Pagamentos" };

export default async function PaymentsPage() {
  const [payments, refunds] = await Promise.all([adminService.getPayments(), adminService.getRefunds()]);
  const paid = payments.filter((payment) => payment.status === "PAID").reduce((sum, payment) => sum + payment.amount, 0);
  const pending = payments.filter((payment) => payment.status === "PENDING").length;
  const failed = payments.filter((payment) => payment.status === "FAILED").length;
  return (
    <AdminPage
      eyebrow="Financeiro"
      title="Pagamentos"
      description="Acompanhe situação financeira dos pedidos sem expor dados sensíveis de cartão."
      metrics={[
        { label: "Volume pago", value: formatCurrency(paid), tone: "success" },
        { label: "Pagamentos pendentes", value: formatNumber(pending), tone: pending ? "warning" : "success" },
        { label: "Pagamentos falhos", value: formatNumber(failed), tone: failed ? "danger" : "success" },
        { label: "Transações", value: formatNumber(payments.length), detail: "Conjunto demonstrativo" },
      ]}
    >
      <DemoDataNotice>Não há gateway conectado. Conciliação e estornos exibidos são apenas fluxos de interface.</DemoDataNotice>
      <PaymentOperations payments={payments} refunds={refunds} mode="overview" />
    </AdminPage>
  );
}
