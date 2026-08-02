import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/menu/product-form";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = { title: "Editar produto" };

export default async function EditProductPage({ params }: { readonly params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const [product, categories, optionGroups, units] = await Promise.all([
    adminService.getProduct(productId),
    adminService.getCategories(),
    adminService.getOptionGroups(),
    adminService.getUnits(),
  ]);
  if (!product) notFound();
  return <ProductForm categories={categories} optionGroups={optionGroups} product={product} units={units} />;
}
