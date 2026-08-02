import { KitchenBoard } from "@/components/admin/kitchen/kitchen-board";
import { adminService } from "@/features/admin/services/admin-service";
import { resolveAdminUnit } from "@/features/admin/utils/admin-unit";

export const metadata = { title: "Cozinha" };

const referenceTime = "2026-07-25T15:00:00-03:00";

export default async function KitchenPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const [orders, units] = await Promise.all([
    adminService.getKitchenOrders(),
    adminService.getUnits(),
  ]);
  const unitId = resolveAdminUnit(params.unit, units);

  return (
    <KitchenBoard
      initialOrders={orders}
      units={units}
      referenceTime={referenceTime}
      initialUnitId={unitId === "all" ? undefined : unitId}
    />
  );
}
