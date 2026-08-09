import type { FulfillmentConfig, OrderDraft, OrderStepId } from "../types/order";

export function validateStep(
  step: OrderStepId,
  order: OrderDraft,
  config: FulfillmentConfig,
): string[] {
  if (step === "menu") {
    return order.cartItems.length > 0 ? [] : ["Adicione pelo menos um item ao pedido."];
  }

  if (step === "customer") {
    const errors: string[] = [];
    if (order.customer.name.trim().length < 2) errors.push("Informe seu nome.");
    if (!/^\d{10,11}$/.test(order.customer.phone.replace(/\D/g, ""))) {
      errors.push("Informe um telefone com DDD válido.");
    }
    return errors;
  }

  if (step === "fulfillment") {
    if (!config.pickupEnabled && !config.deliveryEnabled) {
      return ["As modalidades de atendimento ainda não foram configuradas."];
    }
    if (!order.fulfillmentType) return ["Escolha retirada ou delivery."];
    if (order.fulfillmentType === "PICKUP" && !config.pickupEnabled) {
      return ["A retirada não está disponível no momento."];
    }
    if (order.fulfillmentType === "DELIVERY" && !config.deliveryEnabled) {
      return ["O delivery não está disponível no momento."];
    }
    if (order.fulfillmentType === "DELIVERY") {
      const address = order.deliveryAddress;
      const complete =
        /^\d{8}$/.test(address.cep.replace(/\D/g, "")) &&
        address.street.trim() &&
        address.number.trim() &&
        address.neighborhood.trim() &&
        address.city.trim() &&
        /^[A-Za-z]{2}$/.test(address.state.trim());
      if (!complete) return ["Preencha os campos obrigatórios do endereço."];
    }
  }

  return [];
}
