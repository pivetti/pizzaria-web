import { describe, expect, it } from "vitest";
import {
  calculateOrder,
  calculateUnitPrice,
  formatPrice,
} from "../../src/features/order/lib/calculate-order";
import { createCartItem, createMenuProduct, fulfillmentConfig } from "./fixtures";

describe("calculateUnitPrice", () => {
  it("soma a variação e opções selecionadas de grupos genéricos", () => {
    const product = createMenuProduct();

    const result = calculateUnitPrice(product, "variant-a", {
      "primary-group": ["primary-a"],
      "extras-group": ["extra-a", "extra-b"],
    });

    expect(result).toBe(31);
  });

  it("ignora opções não selecionadas e identificadores inexistentes", () => {
    const product = createMenuProduct();

    expect(
      calculateUnitPrice(product, "variant-b", {
        "primary-group": ["not-configured"],
      }),
    ).toBe(30);
  });

  it("associa opções ao grupo correto mesmo quando identificadores se repetem", () => {
    const product = createMenuProduct({
      optionGroups: [
        {
          id: "group-a",
          name: "Grupo A",
          selection: "single",
          options: [{ id: "shared", name: "Opção A", price: 2 }],
        },
        {
          id: "group-b",
          name: "Grupo B",
          selection: "single",
          options: [{ id: "shared", name: "Opção B", price: 9 }],
        },
      ],
    });

    expect(calculateUnitPrice(product, "variant-a", { "group-a": ["shared"] })).toBe(22);
  });
});

describe("calculateOrder", () => {
  const items = [
    createCartItem({ id: "item-a", quantity: 2, unitPrice: 10, totalPrice: 999 }),
    createCartItem({ id: "item-b", quantity: 3, unitPrice: 5.5, totalPrice: 0 }),
  ];

  it("calcula subtotal e quantidade a partir do preço unitário e da quantidade atuais", () => {
    expect(calculateOrder(items, "PICKUP", fulfillmentConfig)).toEqual({
      subtotal: 36.5,
      deliveryFee: 0,
      total: 36.5,
      itemCount: 5,
    });
  });

  it("adiciona a taxa configurada ao delivery", () => {
    expect(calculateOrder(items, "DELIVERY", fulfillmentConfig)).toEqual({
      subtotal: 36.5,
      deliveryFee: 7.5,
      total: 44,
      itemCount: 5,
    });
  });

  it("mantém a taxa desconhecida como nula e não inventa valor no total", () => {
    expect(
      calculateOrder(items, "DELIVERY", {
        pickupEnabled: true,
        deliveryEnabled: true,
      }),
    ).toEqual({
      subtotal: 36.5,
      deliveryFee: null,
      total: 36.5,
      itemCount: 5,
    });
  });

  it("mantém a taxa nula enquanto a modalidade não foi escolhida", () => {
    expect(calculateOrder(items, null, fulfillmentConfig)).toEqual({
      subtotal: 36.5,
      deliveryFee: null,
      total: 36.5,
      itemCount: 5,
    });
  });
});

describe("formatPrice", () => {
  it("formata valores em reais no padrão brasileiro", () => {
    expect(formatPrice(36.5)).toMatch(/^R\$\s36,50$/);
  });
});
