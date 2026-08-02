import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AvailabilityView } from "@/components/admin/menu/availability-view";
import { adminService } from "@/features/admin/services/admin-service";
import { resolveAdminUnit } from "@/features/admin/utils/admin-unit";

export const metadata: Metadata = { title: "Disponibilidade do cardápio" };

export default async function AdminAvailabilityPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const [products, units] = await Promise.all([adminService.getProducts(), adminService.getUnits()]);
  const unitId = resolveAdminUnit(params.unit, units);
  if (unitId === "all" && units[0]) redirect(`/admin/cardapio/disponibilidade?unit=${encodeURIComponent(units[0].id)}`);
  return <AvailabilityView products={products} units={units} initialUnitId={unitId} />;
}
