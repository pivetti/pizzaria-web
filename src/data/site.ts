import type {
  NavItem,
  Promotion,
  Review,
  SiteDetails,
} from "@/types";

export const site: SiteDetails = {
  name: "Chefia Pizzaria",
  slogan: "O sabor que manda.",
  phone: "(46) 99930-4047",
  whatsappUrl: "https://wa.me/5546999304047",
  address: "Av. Nossa Sra. da Luz, 994 - Centro, Clevelândia - PR, 85530-000",
  addressDetails: {
    streetAddress: "Av. Nossa Sra. da Luz, 994",
    addressLocality: "Clevelândia",
    addressRegion: "PR",
    postalCode: "85530-000",
    addressCountry: "BR",
  },
  hours: null,
  instagram: null,
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Av.%20Nossa%20Sra.%20da%20Luz%2C%20994%20-%20Centro%2C%20Clevel%C3%A2ndia%20-%20PR%2C%2085530-000",
};

export const navigation: NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Cardápio", href: "/cardapio" },
  { label: "Sobre", href: "/sobre" },
  { label: "Reservas", href: "/reservas" },
  { label: "Contato", href: "/contato" },
];

// Seções comerciais sem conteúdo confirmado permanecem ocultas.
export const promotion: Promotion | null = null;
export const reviews: Review[] = [];

export const homeSections = {
  promotion: promotion !== null,
  reviews: reviews.length > 0,
  location: Boolean(site.address || site.hours),
};
