import type {
  CartItem,
  Customer,
  DeliveryAddress,
  FulfillmentConfig,
  MenuProduct,
  OrderDraft,
  OrderTotals,
} from "../../src/features/order/types/order";

export const fulfillmentConfig: FulfillmentConfig = {
  pickupEnabled: true,
  deliveryEnabled: true,
  deliveryFee: 7.5,
};

export function createMenuProduct(overrides: Partial<MenuProduct> = {}): MenuProduct {
  return {
    id: "synthetic-product",
    categoryId: "synthetic-category",
    name: "Produto sintético",
    description: "Fixture exclusiva dos testes.",
    productType: "OTHER",
    variants: [
      { id: "variant-a", name: "Variação A", price: 20 },
      { id: "variant-b", name: "Variação B", price: 30 },
    ],
    optionGroups: [
      {
        id: "primary-group",
        name: "Escolha principal",
        selection: "single",
        options: [
          { id: "primary-a", name: "Opção Alfa", price: 2 },
          { id: "primary-b", name: "Opção Beta", price: 3 },
        ],
      },
      {
        id: "extras-group",
        name: "Complementos de teste",
        selection: "multiple",
        options: [
          { id: "extra-a", name: "Complemento Um", price: 4 },
          { id: "extra-b", name: "Complemento Dois", price: 5 },
        ],
      },
    ],
    removableIngredients: ["Ingrediente Um", "Ingrediente Dois"],
    available: true,
    ...overrides,
  };
}

export function createCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: "synthetic-cart-item",
    productId: "synthetic-product",
    productName: "Produto sintético",
    variantId: "variant-a",
    variantName: "Variação A",
    quantity: 1,
    selections: [],
    removedIngredients: [],
    notes: "",
    unitPrice: 20,
    totalPrice: 20,
    ...overrides,
  };
}

type OrderOverrides = Omit<Partial<OrderDraft>, "customer" | "deliveryAddress"> & {
  customer?: Partial<Customer>;
  deliveryAddress?: Partial<DeliveryAddress>;
};

export function createOrder(overrides: OrderOverrides = {}): OrderDraft {
  return {
    activeStep: overrides.activeStep ?? "menu",
    cartItems: overrides.cartItems ?? [createCartItem()],
    customer: {
      name: "Cliente de Teste",
      phone: "(11) 99999-9999",
      ...overrides.customer,
    },
    fulfillmentType:
      overrides.fulfillmentType === undefined ? "PICKUP" : overrides.fulfillmentType,
    deliveryAddress: {
      cep: "12345-678",
      street: "Rua de Teste",
      number: "123",
      complement: "",
      neighborhood: "Bairro de Teste",
      city: "Cidade de Teste",
      state: "TS",
      reference: "",
      ...overrides.deliveryAddress,
    },
  };
}

export function createTotals(overrides: Partial<OrderTotals> = {}): OrderTotals {
  return {
    subtotal: 20,
    deliveryFee: 0,
    total: 20,
    itemCount: 1,
    ...overrides,
  };
}
