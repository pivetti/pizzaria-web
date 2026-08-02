import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/menu/product-form";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = { title: "Novo produto" };

export default async function NewProductPage() {
  const [categories, optionGroups, units] = await Promise.all([adminService.getCategories(), adminService.getOptionGroups(), adminService.getUnits()]);
  return <ProductForm categories={categories} optionGroups={optionGroups} units={units} />;
}
