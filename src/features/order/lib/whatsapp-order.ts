import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatPrice } from "./calculate-order";
import type { CartItem, OrderDraft, OrderTotals } from "../types/order";

function appendItem(lines: string[], item: CartItem) {
  lines.push(`${item.quantity}x ${item.productName} — ${item.variantName}`);

  for (const selection of item.selections) {
    if (selection.options.length > 0) {
      lines.push(`${selection.groupName}: ${selection.options.map((option) => option.name).join(", ")}`);
    }
  }

  if (item.removedIngredients.length > 0) {
    lines.push(`Retirar: ${item.removedIngredients.join(", ")}`);
  }
  if (item.notes.trim()) lines.push(`Observação do item: ${item.notes.trim()}`);
  lines.push(`Subtotal do item: ${formatPrice(item.unitPrice * item.quantity)}`, "");
}

function appendAddress(lines: string[], order: OrderDraft) {
  const address = order.deliveryAddress;
  lines.push(
    "Endereço:",
    `${address.street.trim()}, ${address.number.trim()}${address.complement.trim() ? ` — ${address.complement.trim()}` : ""}`,
    `${address.neighborhood.trim()} — ${address.city.trim()}/${address.state.trim().toUpperCase()}`,
    `CEP: ${address.cep.trim()}`,
  );
  if (address.reference.trim()) lines.push(`Referência: ${address.reference.trim()}`);
  lines.push("");
}

export function formatOrderWhatsAppMessage(order: OrderDraft, totals: OrderTotals) {
  const lines = ["Olá! Gostaria de solicitar este pedido na Chefia:", ""];

  order.cartItems.forEach((item) => appendItem(lines, item));

  const fulfillmentLabel =
    order.fulfillmentType === "DELIVERY"
      ? "Delivery"
      : order.fulfillmentType === "PICKUP"
        ? "Retirada"
        : "Não informado";
  lines.push("Tipo:", fulfillmentLabel, "");
  if (order.fulfillmentType === "DELIVERY") appendAddress(lines, order);

  lines.push(`Subtotal: ${formatPrice(totals.subtotal)}`);
  if (order.fulfillmentType === "DELIVERY") {
    lines.push(
      totals.deliveryFee === null
        ? "Taxa de entrega: a confirmar"
        : `Taxa de entrega: ${formatPrice(totals.deliveryFee)}`,
    );
  }
  lines.push(`Total estimado: ${formatPrice(totals.total)}`, "", "Cliente:", order.customer.name.trim());
  if (order.customer.phone.trim()) lines.push(`Telefone: ${order.customer.phone.trim()}`);
  lines.push("", "Aguardo a confirmação da disponibilidade e do valor final pela equipe da Chefia.");

  return lines.join("\n");
}

export function createOrderWhatsAppUrl(baseUrl: string, order: OrderDraft, totals: OrderTotals) {
  return buildWhatsAppUrl(baseUrl, formatOrderWhatsAppMessage(order, totals));
}
