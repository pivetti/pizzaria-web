import { StatusBadge, type StatusBadgeTone } from "@/components/admin/ui/status-badge";
import type { FulfillmentType, Order, OrderStatus } from "@/features/admin/types";
import { ORDER_STATUS_LABELS } from "@/features/admin/utils/format";

const statusTones: Readonly<Record<OrderStatus, StatusBadgeTone>> = {
  DRAFT: "neutral",
  PENDING_PAYMENT: "warning",
  PENDING_CONFIRMATION: "warning",
  CONFIRMED: "info",
  PREPARING: "primary",
  READY: "success",
  OUT_FOR_DELIVERY: "info",
  COMPLETED: "success",
  CANCELED: "danger",
};

const terminalStatuses: ReadonlyArray<OrderStatus> = ["COMPLETED", "CANCELED"];

export function OrderStatusBadge({ status }: { readonly status: OrderStatus }) {
  return (
    <StatusBadge tone={statusTones[status]}>
      {ORDER_STATUS_LABELS[status]}
    </StatusBadge>
  );
}

export function isTerminalOrderStatus(status: OrderStatus) {
  return terminalStatuses.includes(status);
}

export function isOrderDelayed(
  order: Order,
  referenceTime: string,
  status: OrderStatus = order.status,
) {
  if (!order.promisedAt || isTerminalOrderStatus(status)) return false;
  const promisedAt = Date.parse(order.promisedAt);
  const reference = Date.parse(referenceTime);
  return Number.isFinite(promisedAt) && Number.isFinite(reference) && reference > promisedAt;
}

export function getNextOrderStatus(
  status: OrderStatus,
  fulfillmentType: FulfillmentType,
): OrderStatus | null {
  switch (status) {
    case "DRAFT":
      return "PENDING_CONFIRMATION";
    case "PENDING_PAYMENT":
      return "PENDING_CONFIRMATION";
    case "PENDING_CONFIRMATION":
      return "CONFIRMED";
    case "CONFIRMED":
      return "PREPARING";
    case "PREPARING":
      return "READY";
    case "READY":
      return fulfillmentType === "DELIVERY" ? "OUT_FOR_DELIVERY" : "COMPLETED";
    case "OUT_FOR_DELIVERY":
      return "COMPLETED";
    case "COMPLETED":
    case "CANCELED":
      return null;
  }
}

export function getPreviousKitchenStatus(status: OrderStatus): OrderStatus | null {
  if (status === "PREPARING") return "CONFIRMED";
  if (status === "READY") return "PREPARING";
  return null;
}
