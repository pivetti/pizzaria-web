import type { FulfillmentConfig, MenuCategory, MenuProduct } from "../types/order";

/**
 * Categorias estruturais confirmadas para a futura carga do cardápio.
 * Produtos e preços permanecem vazios até a Chefia fornecer os dados oficiais.
 */
export const menuCategories: readonly MenuCategory[] = [
  { id: "pizzas", name: "Pizzas" },
  { id: "esfihas", name: "Esfihas" },
  { id: "combos", name: "Combos" },
  { id: "bebidas", name: "Bebidas" },
];

export const menuProducts: readonly MenuProduct[] = [];

export function isPublishedMenuProduct(product: MenuProduct) {
  return (
    product.available &&
    product.name.trim().length > 0 &&
    product.variants.length > 0 &&
    product.variants.every(
      (variant) =>
        variant.name.trim().length > 0 && Number.isFinite(variant.price) && variant.price >= 0,
    ) &&
    product.optionGroups.every((group) =>
      group.options.every((option) => Number.isFinite(option.price)),
    )
  );
}

export const publishedMenuProducts = menuProducts.filter(isPublishedMenuProduct);

/**
 * Nenhuma modalidade foi publicada porque horários e regras comerciais ainda
 * não foram confirmados. Ative somente após receber os dados oficiais.
 */
export const fulfillmentConfig: FulfillmentConfig = {
  pickupEnabled: false,
  deliveryEnabled: false,
};
