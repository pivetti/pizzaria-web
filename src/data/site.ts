import type { Benefit, NavItem, Product } from "@/types";

export const site = {
  name: "Chefia Pizzaria",
  slogan: "O sabor que manda.",
  phone: "(46) 99930-4047",
  address: "A definir",
  hours: "A definir",
  instagram: "A definir",
};

export const navigation: NavItem[] = [
  { label: "Início", href: "/" }, { label: "Cardápio", href: "/cardapio" },
  { label: "Reservas", href: "/reservas" }, { label: "Sobre", href: "/sobre" },
  { label: "Contato", href: "/contato" },
];

// Conteúdo demonstrativo: substituir pelos produtos reais quando fornecidos.
export const featuredProducts: Product[] = [
  { name: "Pizza Calabresa", category: "Pizza", description: "Uma combinação clássica preparada com o cuidado da Chefia." },
  { name: "Pizza Frango com Catupiry", category: "Pizza", description: "Cremosa, generosa e feita para dividir bons momentos." },
  { name: "Esfiha de Carne", category: "Esfiha", description: "Massa artesanal e recheio saboroso em cada pedaço." },
  { name: "Esfiha de Frango", category: "Esfiha", description: "Uma escolha leve, macia e cheia de sabor." },
];

export const benefits: Benefit[] = [
  { title: "Massa preparada com cuidado", description: "Atenção em cada etapa do preparo.", icon: "heart" },
  { title: "Ingredientes selecionados", description: "Escolhas que valorizam cada sabor.", icon: "leaf" },
  { title: "Pizzas e esfihas artesanais", description: "Feitas para chegar à mesa com personalidade.", icon: "fire" },
  { title: "Delivery rápido", description: "Praticidade para aproveitar onde estiver.", icon: "bike" },
];
