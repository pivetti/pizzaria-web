import type { Metadata } from "next";
import { CombosView } from "@/components/admin/menu/combos-view";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = { title: "Combos" };

export default async function AdminCombosPage() {
  const [combos, products, units] = await Promise.all([adminService.getCombos(), adminService.getProducts(), adminService.getUnits()]);
  return <CombosView initialCombos={combos} products={products} units={units} />;
}
