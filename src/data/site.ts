import type {
  Benefit,
  Differential,
  MenuCategory,
  NavItem,
  OrderingStep,
  Product,
  Promotion,
  Review,
  SiteDetails,
} from "@/types";

export const site: SiteDetails = {
  name: "Chefia Pizzaria",
  slogan: "O sabor que manda.",
  phone: "(46) 99930-4047",
  whatsappUrl:
    "https://wa.me/5546999304047?text=Ol%C3%A1%21%20Gostaria%20de%20fazer%20um%20pedido%20na%20Chefia%20Pizzaria.",
  address: null,
  hours: null,
  instagram: null,
  mapUrl: null,
};

export const navigation: NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Cardápio", href: "/cardapio" },
  { label: "Sobre", href: "/sobre" },
  { label: "Reservas", href: "/reservas" },
  { label: "Contato", href: "/contato" },
];

export const menuCategories: MenuCategory[] = [
  {
    name: "Pizzas",
    slug: "pizzas",
    description: "Área preparada para reunir as opções de pizza do cardápio.",
    href: "/cardapio#pizzas",
  },
  {
    name: "Esfihas",
    slug: "esfihas",
    description: "Área preparada para reunir as esfihas do cardápio.",
    href: "/cardapio#esfihas",
  },
  {
    name: "Combos",
    slug: "combos",
    description: "Espaço preparado para os combos confirmados da Chefia.",
    href: "/cardapio#combos",
  },
  {
    name: "Bebidas",
    slug: "bebidas",
    description: "Espaço preparado para as bebidas confirmadas no cardápio.",
    href: "/cardapio#bebidas",
  },
];

// Conteúdo demonstrativo: substituir pelos produtos reais quando fornecidos.
export const featuredProducts: Product[] = [
  {
    name: "Pizza Calabresa",
    category: "Pizza",
    description: "Uma combinação clássica preparada com o cuidado da Chefia.",
    href: "/cardapio#pizzas",
  },
  {
    name: "Pizza Frango com Catupiry",
    category: "Pizza",
    description: "Cremosa, generosa e feita para dividir bons momentos.",
    href: "/cardapio#pizzas",
  },
  {
    name: "Esfiha de Carne",
    category: "Esfiha",
    description: "Massa artesanal e recheio saboroso em cada pedaço.",
    href: "/cardapio#esfihas",
  },
  {
    name: "Esfiha de Frango",
    category: "Esfiha",
    description: "Uma escolha leve, macia e cheia de sabor.",
    href: "/cardapio#esfihas",
  },
];

export const benefits: Benefit[] = [
  { title: "Pizzas artesanais", description: "Preparo cuidadoso em cada pedido.", icon: "fire" },
  { title: "Esfihas preparadas na hora", description: "Sabor e atenção em cada etapa.", icon: "heart" },
  { title: "Delivery rápido", description: "Praticidade para pedir onde estiver.", icon: "bike" },
  { title: "Pedido fácil e seguro", description: "Poucos passos para montar e confirmar.", icon: "leaf" },
];

export const differentials: Differential[] = [
  { title: "Preparo cuidadoso", description: "Atenção do começo ao fim de cada receita." },
  { title: "Ingredientes selecionados", description: "Escolhas feitas para valorizar cada sabor." },
  { title: "Pizzas e esfihas", description: "Variedade para diferentes momentos e vontades." },
  { title: "Pedido simples", description: "Um fluxo direto para escolher e personalizar." },
  { title: "Delivery e retirada", description: "Você escolhe como prefere receber seu pedido." },
];

export const orderingSteps: OrderingStep[] = [
  { number: "01", title: "Escolha", description: "Navegue pelo cardápio e selecione seus sabores." },
  { number: "02", title: "Personalize", description: "Ajuste as opções disponíveis do seu jeito." },
  { number: "03", title: "Receba ou retire", description: "Confirme o pedido e escolha a melhor forma de receber." },
];

// Estas áreas permanecem ocultas até receberem conteúdo real e confirmado.
export const promotion: Promotion | null = null;
export const reviews: Review[] = [];

export const homeSections = {
  promotion: promotion !== null,
  reviews: reviews.length > 0,
  location: Boolean(site.address || site.hours),
};
