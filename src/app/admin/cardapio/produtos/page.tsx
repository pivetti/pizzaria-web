import type { Metadata } from "next";
import { ProductsView } from "@/components/admin/menu/products-view";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = { title: "Produtos do cardápio" };

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([adminService.getProducts(), adminService.getCategories()]);
  return <ProductsView categories={categories} initialProducts={products} />;
}
