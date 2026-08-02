import { DELIVERY_FEE } from "../data/mock-menu";
import type { CartItem, FulfillmentType, MenuProduct, OrderTotals } from "../types/order";
export const formatPrice = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
export function calculatePizzaPrice(product: MenuProduct, variantId: string, flavorIds: string[], optionIds: string[]) {
  const base = product.variants.find(v => v.id === variantId)?.price ?? 0;
  const flavors = product.optionGroups.find(g => g.id === "flavors")?.options.filter(o => flavorIds.includes(o.id)).map(o => o.price) ?? [];
  const extras = product.optionGroups.flatMap(g => g.id === "flavors" ? [] : g.options).filter(o => optionIds.includes(o.id)).reduce((sum, o) => sum + o.price, 0);
  return base + Math.max(0, ...flavors) + extras;
}
export function calculateOrder(cartItems: CartItem[], fulfillment: FulfillmentType | null): OrderTotals {
  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = fulfillment === "DELIVERY" ? DELIVERY_FEE : 0;
  return { subtotal, deliveryFee, discount: 0, total: subtotal + deliveryFee, itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0) };
}
