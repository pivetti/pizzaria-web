import { ResourceList } from "@/components/admin/tables/resource-list";
import type { Payment } from "@/features/admin/types";
import { formatCurrency, formatDateTime, getStatusLabel, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from "@/features/admin/utils/format";

export function PaymentList({ payments, caption }: { payments: ReadonlyArray<Payment>; caption: string }) {
  return (
    <ResourceList
      caption={caption}
      searchPlaceholder="Buscar pedido, cliente ou identificador"
      filterField="status"
      filterLabel="Todos os status"
      fields={[
        { key: "order", label: "Pedido" },
        { key: "customer", label: "Cliente" },
        { key: "method", label: "Método" },
        { key: "provider", label: "Provedor" },
        { key: "amount", label: "Valor" },
        { key: "status", label: "Status", format: "status" },
        { key: "external", label: "Identificador" },
        { key: "date", label: "Criado em" },
      ]}
      records={payments.map((payment) => ({
        id: payment.id,
        values: {
          order: payment.orderNumber,
          customer: payment.customerName,
          method: getStatusLabel(PAYMENT_METHOD_LABELS, payment.method),
          provider: payment.provider,
          amount: formatCurrency(payment.amount),
          status: getStatusLabel(PAYMENT_STATUS_LABELS, payment.status),
          external: payment.externalId ?? "Pagamento manual",
          date: formatDateTime(payment.createdAt),
        },
      }))}
    />
  );
}
