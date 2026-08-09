export type OrderStepId = "menu" | "customer" | "fulfillment" | "confirmation";

export type FulfillmentType = "DELIVERY" | "PICKUP";

export type ProductType = "PIZZA" | "ESFIHA" | "DRINK" | "COMBO" | "OTHER";

export type Variant = {
  id: string;
  name: string;
  price: number;
};

export type ProductOption = {
  id: string;
  name: string;
  price: number;
};

export type OptionGroup = {
  id: string;
  name: string;
  selection: "single" | "multiple";
  minSelections?: number;
  maxSelections?: number;
  options: ProductOption[];
};

export type MenuProduct = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl?: string;
  productType: ProductType;
  variants: Variant[];
  optionGroups: OptionGroup[];
  removableIngredients?: string[];
  available: boolean;
};

export type MenuCategory = {
  id: string;
  name: string;
};

export type SelectedOption = {
  id: string;
  name: string;
  price: number;
};

export type CartSelection = {
  groupId: string;
  groupName: string;
  options: SelectedOption[];
};

export type CartItem = {
  id: string;
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  quantity: number;
  selections: CartSelection[];
  removedIngredients: string[];
  notes: string;
  unitPrice: number;
  totalPrice: number;
};

export type Customer = {
  name: string;
  phone: string;
};

export type DeliveryAddress = {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  reference: string;
};

export type FulfillmentConfig = {
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryFee?: number;
};

export type OrderDraft = {
  activeStep: OrderStepId;
  cartItems: CartItem[];
  customer: Customer;
  fulfillmentType: FulfillmentType | null;
  deliveryAddress: DeliveryAddress;
};

export type OrderTotals = {
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  itemCount: number;
};
