import type {
  CartItem,
  FulfillmentConfig,
  FulfillmentType,
  MenuProduct,
  OrderTotals,
} from "../types/order";

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

export function calculateUnitPrice(
  product: MenuProduct,
  variantId: string,
  selectedOptionIds: Readonly<Record<string, readonly string[]>>,
) {
  const base = product.variants.find((variant) => variant.id === variantId)?.price ?? 0;
  const options = product.optionGroups
    .flatMap((group) =>
      group.options.filter((option) => selectedOptionIds[group.id]?.includes(option.id)),
    )
    .reduce((sum, option) => sum + option.price, 0);

  return base + options;
}

export function calculateOrder(
  cartItems: readonly CartItem[],
  fulfillment: FulfillmentType | null,
  config: FulfillmentConfig,
): OrderTotals {
  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee =
    fulfillment === "DELIVERY" ? (config.deliveryFee ?? null) : fulfillment === "PICKUP" ? 0 : null;
  const total = subtotal + (deliveryFee ?? 0);

  return {
    subtotal,
    deliveryFee,
    total,
    itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
  };
}
