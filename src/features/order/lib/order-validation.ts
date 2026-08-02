import type { OrderDraft, OrderStepId } from "../types/order";
export function validateStep(step: OrderStepId, order: OrderDraft, total = 0): string[] {
  if (step === "fulfillment") return order.fulfillmentType ? [] : ["Escolha delivery ou retirada."];
  if (step === "menu") return order.cartItems.length ? [] : ["Adicione pelo menos um item."];
  if (step === "customer") { const errors = []; if (order.customer.name.trim().length < 3) errors.push("Informe o nome completo."); if (order.customer.phone.replace(/\D/g, "").length < 10) errors.push("Informe um telefone válido."); if (order.customer.email && !/^\S+@\S+\.\S+$/.test(order.customer.email)) errors.push("Informe um e-mail válido."); return errors; }
  if (step === "delivery" && order.fulfillmentType === "DELIVERY") { const a = order.deliveryAddress; return a.cep.replace(/\D/g, "").length === 8 && a.street && a.number && a.neighborhood && a.city && a.state ? [] : ["Preencha os campos obrigatórios do endereço."]; }
  if (step === "payment") { if (!order.payment.method) return ["Escolha uma forma de pagamento."]; if (order.payment.method === "CASH" && order.payment.needsChange && Number(order.payment.cashAmount.replace(",", ".")) < total) return ["O valor para troco deve ser igual ou superior ao total."]; }
  return [];
}
