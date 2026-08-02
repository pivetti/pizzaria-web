import type { Metadata } from "next";
import { MenuOverview } from "@/components/admin/menu/menu-overview";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = { title: "Cardápio" };

export default async function AdminMenuPage() {
  const [products, categories, optionGroups, combos, units] = await Promise.all([
    adminService.getProducts(),
    adminService.getCategories(),
    adminService.getOptionGroups(),
    adminService.getCombos(),
    adminService.getUnits(),
  ]);
  return <MenuOverview categories={categories} combos={combos} optionGroups={optionGroups} products={products} units={units} />;
}
