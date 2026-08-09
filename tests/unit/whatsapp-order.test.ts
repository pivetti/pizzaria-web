import { describe, expect, it } from "vitest";
import { formatPrice } from "../../src/features/order/lib/calculate-order";
import { createCartItem, createOrder, createTotals } from "./fixtures";

import {
  createOrderWhatsAppUrl,
  formatOrderWhatsAppMessage,
} from "../../src/features/order/lib/whatsapp-order";

function expectNoFakeProcessingLanguage(message: string) {
  expect(message).not.toMatch(/\bCHF-\d+\b/i);
  expect(message).not.toMatch(/n[úu]mero do pedido/i);
  expect(message).not.toMatch(/status(?: do pedido)?/i);
  expect(message).not.toMatch(/pedido (?:foi )?(?:confirmado|processado|recebido)/i);
  expect(message).not.toMatch(/confirmamos (?:o|seu) pedido/i);
}

describe("formatOrderWhatsAppMessage", () => {
  it("descreve quantidades, grupos genéricos, remoções e observações na retirada", () => {
    const item = createCartItem({
      productName: "Produto sintético",
      variantName: "Variação A",
      quantity: 2,
      unitPrice: 12.5,
      totalPrice: 25,
      selections: [
        {
          groupId: "primary-group",
          groupName: "Escolha principal",
          options: [
            { id: "primary-a", name: "Opção Alfa", price: 0 },
            { id: "primary-b", name: "Opção Beta", price: 0 },
          ],
        },
        { groupId: "empty-group", groupName: "Grupo vazio", options: [] },
      ],
      removedIngredients: ["Ingrediente Um", "Ingrediente Dois"],
      notes: "  Observação sintética do item.  ",
    });
    const order = createOrder({
      cartItems: [item],
      customer: { name: "  Cliente de Teste  ", phone: "  (11) 99999-9999  " },
      fulfillmentType: "PICKUP",
    });
    const totals = createTotals({ subtotal: 25, deliveryFee: 0, total: 25, itemCount: 2 });

    const message = formatOrderWhatsAppMessage(order, totals);

    expect(message).toContain("2x Produto sintético — Variação A");
    expect(message).toContain("Escolha principal: Opção Alfa, Opção Beta");
    expect(message).not.toContain("Grupo vazio:");
    expect(message).toContain("Retirar: Ingrediente Um, Ingrediente Dois");
    expect(message).toContain("Observação do item: Observação sintética do item.");
    expect(message).toContain(`Subtotal do item: ${formatPrice(25)}`);
    expect(message).toContain("Tipo:\nRetirada");
    expect(message).toContain(`Subtotal: ${formatPrice(25)}`);
    expect(message).toContain(`Total estimado: ${formatPrice(25)}`);
    expect(message).toContain("Cliente:\nCliente de Teste");
    expect(message).toContain("Telefone: (11) 99999-9999");
    expect(message).not.toContain("Endereço:");
    expect(message).not.toContain("Taxa de entrega:");
    expect(message).toContain(
      "Aguardo a confirmação da disponibilidade e do valor final pela equipe da Chefia.",
    );
    expectNoFakeProcessingLanguage(message);
  });

  it("inclui endereço completo e sinaliza uma taxa de delivery ainda desconhecida", () => {
    const order = createOrder({
      fulfillmentType: "DELIVERY",
      deliveryAddress: {
        cep: " 12345-678 ",
        street: " Rua de Teste ",
        number: " 123 ",
        complement: " Sala T ",
        neighborhood: " Bairro de Teste ",
        city: " Cidade de Teste ",
        state: " ts ",
        reference: " Próximo ao marco sintético ",
      },
    });
    const totals = createTotals({ deliveryFee: null });

    const message = formatOrderWhatsAppMessage(order, totals);

    expect(message).toContain("Tipo:\nDelivery");
    expect(message).toContain("Endereço:\nRua de Teste, 123 — Sala T");
    expect(message).toContain("Bairro de Teste — Cidade de Teste/TS");
    expect(message).toContain("CEP: 12345-678");
    expect(message).toContain("Referência: Próximo ao marco sintético");
    expect(message).toContain("Taxa de entrega: a confirmar");
    expect(message).toContain(`Total estimado: ${formatPrice(20)}`);
    expectNoFakeProcessingLanguage(message);
  });

  it("exibe a taxa conhecida e o total estimado correspondente", () => {
    const message = formatOrderWhatsAppMessage(
      createOrder({ fulfillmentType: "DELIVERY" }),
      createTotals({ deliveryFee: 7.5, total: 27.5 }),
    );

    expect(message).toContain(`Taxa de entrega: ${formatPrice(7.5)}`);
    expect(message).toContain(`Total estimado: ${formatPrice(27.5)}`);
  });

  it("não presume retirada quando a modalidade ainda não foi informada", () => {
    const message = formatOrderWhatsAppMessage(
      createOrder({ fulfillmentType: null }),
      createTotals({ deliveryFee: null }),
    );

    expect(message).toContain("Tipo:\nNão informado");
    expect(message).not.toContain("Tipo:\nRetirada");
  });
});

describe("createOrderWhatsAppUrl", () => {
  it("gera uma URL wa.me codificada com exatamente a mensagem estruturada", () => {
    const order = createOrder({ fulfillmentType: "PICKUP" });
    const totals = createTotals();

    const result = createOrderWhatsAppUrl(
      "https://wa.me/5546999304047?text=anterior#fragmento",
      order,
      totals,
    );
    const url = new URL(result);

    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/5546999304047");
    expect([...url.searchParams.keys()]).toEqual(["text"]);
    expect(url.searchParams.get("text")).toBe(formatOrderWhatsAppMessage(order, totals));
    expect(result).not.toContain("\n");
    expect(result).not.toContain(" ");
    expect(result).toContain("%C3");
    expectNoFakeProcessingLanguage(url.searchParams.get("text") ?? "");
  });
});
