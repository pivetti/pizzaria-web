import { OrderListView } from "@/components/admin/orders/order-list-view";
import { adminService } from "@/features/admin/services/admin-service";
import type { OrderStatus } from "@/features/admin/types";

export const metadata = { title: "Pedidos" };

const referenceTime = "2026-07-25T15:00:00-03:00";

const orderStatuses: ReadonlyArray<OrderStatus> = ["DRAFT", "PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "COMPLETED", "CANCELED"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const requestedStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const initialStatus = orderStatuses.find((status) => status === requestedStatus);
  const requestedUnit = Array.isArray(params.unit) ? params.unit[0] : params.unit;
  const [orders, units] = await Promise.all([
    adminService.getOrders(),
    adminService.getUnits(),
  ]);
  const initialUnit = units.some((unit) => unit.id === requestedUnit) ? requestedUnit : undefined;

  return (
    <OrderListView
      key={initialStatus ?? "ALL"}
      initialOrders={orders}
      units={units}
      referenceTime={referenceTime}
      initialStatus={initialStatus}
      initialUnit={initialUnit}
    />
  );
}
