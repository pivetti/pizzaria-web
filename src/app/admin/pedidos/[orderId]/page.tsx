import { notFound } from "next/navigation";
import { OrderDetailView } from "@/components/admin/orders/order-detail-view";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata = { title: "Detalhe do pedido" };

const referenceTime = "2026-07-25T15:00:00-03:00";

export default async function OrderDetailPage({
  params,
}: {
  readonly params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await adminService.getOrder(orderId);

  if (!order) notFound();

  const [unit, payment, delivery, allAuditLogs, allRefunds] = await Promise.all([
    adminService.getUnit(order.unitId),
    order.paymentId ? adminService.getPayment(order.paymentId) : Promise.resolve(null),
    order.deliveryId ? adminService.getDelivery(order.deliveryId) : Promise.resolve(null),
    adminService.getAuditLogs(),
    adminService.getRefunds(),
  ]);
  const relatedIds = [order.id, order.paymentId, order.deliveryId].filter(
    (id): id is string => Boolean(id),
  );
  const auditLogs = allAuditLogs.filter((log) => relatedIds.includes(log.entityId));
  const refundedAmount = payment
    ? allRefunds
        .filter((refund) => refund.paymentId === payment.id && !["FAILED", "CANCELED"].includes(refund.status))
        .reduce((total, refund) => total + refund.amount, 0)
    : 0;

  return (
    <OrderDetailView
      order={order}
      unit={unit}
      payment={payment}
      refundedAmount={refundedAmount}
      delivery={delivery}
      auditLogs={auditLogs}
      referenceTime={referenceTime}
    />
  );
}
