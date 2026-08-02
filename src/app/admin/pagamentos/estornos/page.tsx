import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { PaymentOperations } from "@/components/admin/payments/payment-operations";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatDateTime, getStatusLabel, REFUND_STATUS_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Estornos" };

export default async function RefundsPage() {
  const [refunds, payments] = await Promise.all([adminService.getRefunds(), adminService.getPayments()]);
  return (
    <AdminPage eyebrow="Pagamentos" title="Estornos" description="Acompanhe solicitações, motivos e valores. Um estorno real exigirá permissão e validação no servidor.">
      <DemoDataNotice>Solicitações de estorno não são enviadas a nenhum provedor nesta demonstração.</DemoDataNotice>
      <PaymentOperations payments={payments} refunds={refunds} mode="refunds" />
      <ResourceList caption="Solicitações de estorno" searchPlaceholder="Buscar pedido, motivo ou solicitante" filterField="status" filterLabel="Todos os status" fields={[
        { key: "order", label: "Pedido" }, { key: "original", label: "Valor original" }, { key: "amount", label: "Valor estornado" }, { key: "reason", label: "Motivo" }, { key: "requester", label: "Solicitante" }, { key: "status", label: "Status", format: "status" }, { key: "date", label: "Data" },
      ]} records={refunds.map((refund) => ({ id: refund.id, values: { order: refund.orderNumber, original: formatCurrency(refund.originalAmount), amount: formatCurrency(refund.amount), reason: refund.reason, requester: refund.requestedByName, status: getStatusLabel(REFUND_STATUS_LABELS, refund.status), date: formatDateTime(refund.requestedAt) } }))} />
    </AdminPage>
  );
}
