import type { Metadata } from "next";
import { CategoriesView } from "@/components/admin/menu/categories-view";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = { title: "Categorias do cardápio" };

export default async function AdminCategoriesPage() {
  const [categories, products] = await Promise.all([adminService.getCategories(), adminService.getProducts()]);
  return <CategoriesView initialCategories={categories} products={products} />;
}
