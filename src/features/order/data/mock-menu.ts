import type { MenuProduct, OptionGroup } from "../types/order";

export const categories = [{ id: "pizzas", name: "Pizzas" }, { id: "esfihas", name: "Esfihas" }, { id: "combos", name: "Combos" }, { id: "bebidas", name: "Bebidas" }];
const pizzaOptions: OptionGroup[] = [
  { id: "flavors", name: "Sabores", options: [{ id: "calabresa", name: "Calabresa", price: 0 }, { id: "frango", name: "Frango com Catupiry", price: 4 }, { id: "marguerita", name: "Marguerita", price: 2 }, { id: "quatro-queijos", name: "Quatro Queijos", price: 6 }] },
  { id: "crust", name: "Borda", options: [{ id: "none", name: "Sem borda", price: 0 }, { id: "catupiry", name: "Catupiry", price: 8 }, { id: "cheddar", name: "Cheddar", price: 8 }] },
  { id: "extras", name: "Adicionais", options: [{ id: "extra-cheese", name: "Queijo extra", price: 5 }, { id: "olives", name: "Azeitonas", price: 3 }] },
];
const pizzaVariants = [{ id: "small", name: "Pequena", price: 32 }, { id: "medium", name: "Média", price: 42 }, { id: "large", name: "Grande", price: 52 }, { id: "family", name: "Família", price: 62 }];
// Cardápio e preços provisórios. Futuramente, estes dados virão do banco e os preços serão revalidados no servidor.
export const mockMenu: MenuProduct[] = [
  ...[["pizza-calabresa", "Pizza Calabresa"], ["pizza-frango", "Pizza Frango com Catupiry"], ["pizza-marguerita", "Pizza Marguerita"]].map(([id, name]): MenuProduct => ({ id, categoryId: "pizzas", name, description: "Massa artesanal e ingredientes selecionados.", productType: "PIZZA", variants: pizzaVariants, optionGroups: pizzaOptions, available: true })),
  ...[["esfiha-carne", "Esfiha de Carne", 8], ["esfiha-frango", "Esfiha de Frango", 8], ["esfiha-queijo", "Esfiha de Queijo", 9]].map(([id, name, price]): MenuProduct => ({ id: String(id), categoryId: "esfihas", name: String(name), description: "Esfiha artesanal preparada na Chefia.", productType: "ESFIHA", variants: [{ id: "unit", name: "Unidade", price: Number(price) }], optionGroups: [], available: true })),
  { id: "combo-pizza-refri", categoryId: "combos", name: "Combo Pizza + Refrigerante", description: "Uma pizza grande e um refrigerante para compartilhar.", productType: "COMBO", variants: [{ id: "combo", name: "Combo", price: 65 }], optionGroups: [], available: true },
  { id: "refri-lata", categoryId: "bebidas", name: "Refrigerante lata", description: "Bebida gelada. Sabores a confirmar.", productType: "DRINK", variants: [{ id: "350ml", name: "350 ml", price: 6 }], optionGroups: [], available: true },
  { id: "refri-2l", categoryId: "bebidas", name: "Refrigerante 2L", description: "Bebida gelada. Sabores a confirmar.", productType: "DRINK", variants: [{ id: "2l", name: "2 litros", price: 12 }], optionGroups: [], available: true },
];
export const DELIVERY_FEE = 7;
