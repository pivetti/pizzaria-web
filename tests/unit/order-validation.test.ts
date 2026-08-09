import { describe, expect, it } from "vitest";
import { validateStep } from "../../src/features/order/lib/order-validation";
import { createOrder, fulfillmentConfig } from "./fixtures";

describe("validateStep", () => {
  it("exige ao menos um item no cardápio", () => {
    expect(validateStep("menu", createOrder({ cartItems: [] }), fulfillmentConfig)).toEqual([
      "Adicione pelo menos um item ao pedido.",
    ]);
    expect(validateStep("menu", createOrder(), fulfillmentConfig)).toEqual([]);
  });

  it("valida nome e telefone com DDD", () => {
    expect(
      validateStep(
        "customer",
        createOrder({ customer: { name: " ", phone: "123" } }),
        fulfillmentConfig,
      ),
    ).toEqual(["Informe seu nome.", "Informe um telefone com DDD válido."]);

    expect(
      validateStep(
        "customer",
        createOrder({ customer: { name: "  AB  ", phone: "(11) 99999-9999" } }),
        fulfillmentConfig,
      ),
    ).toEqual([]);
    expect(
      validateStep(
        "customer",
        createOrder({ customer: { name: "AB", phone: "(11) 3333-4444" } }),
        fulfillmentConfig,
      ),
    ).toEqual([]);
  });

  it("informa quando nenhuma modalidade foi configurada", () => {
    expect(
      validateStep("fulfillment", createOrder({ fulfillmentType: null }), {
        pickupEnabled: false,
        deliveryEnabled: false,
      }),
    ).toEqual(["As modalidades de atendimento ainda não foram configuradas."]);
  });

  it("exige uma modalidade disponível", () => {
    expect(validateStep("fulfillment", createOrder({ fulfillmentType: null }), fulfillmentConfig)).toEqual([
      "Escolha retirada ou delivery.",
    ]);
    expect(
      validateStep("fulfillment", createOrder({ fulfillmentType: "PICKUP" }), {
        pickupEnabled: false,
        deliveryEnabled: true,
      }),
    ).toEqual(["A retirada não está disponível no momento."]);
    expect(
      validateStep("fulfillment", createOrder({ fulfillmentType: "DELIVERY" }), {
        pickupEnabled: true,
        deliveryEnabled: false,
      }),
    ).toEqual(["O delivery não está disponível no momento."]);
  });

  it("não exige endereço para retirada", () => {
    expect(
      validateStep(
        "fulfillment",
        createOrder({
          fulfillmentType: "PICKUP",
          deliveryAddress: {
            cep: "",
            street: "",
            number: "",
            neighborhood: "",
            city: "",
            state: "",
          },
        }),
        fulfillmentConfig,
      ),
    ).toEqual([]);
  });

  it("exige endereço completo para delivery e aceita CEP formatado e UF em minúsculas", () => {
    expect(
      validateStep(
        "fulfillment",
        createOrder({ fulfillmentType: "DELIVERY", deliveryAddress: { number: "" } }),
        fulfillmentConfig,
      ),
    ).toEqual(["Preencha os campos obrigatórios do endereço."]);

    expect(
      validateStep(
        "fulfillment",
        createOrder({
          fulfillmentType: "DELIVERY",
          deliveryAddress: { cep: "12345-678", state: "ts" },
        }),
        fulfillmentConfig,
      ),
    ).toEqual([]);
  });

  it("não cria validações artificiais na etapa final", () => {
    expect(validateStep("confirmation", createOrder(), fulfillmentConfig)).toEqual([]);
  });
});
