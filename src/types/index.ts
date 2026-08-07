export type NavItem = { label: string; href: string };
export type Product = {
  name: string;
  category: string;
  description: string;
  href: string;
  image?: string;
  priceLabel?: string;
};
export type Benefit = { title: string; description: string; icon: "heart" | "leaf" | "fire" | "bike" };
export type MenuCategory = {
  name: string;
  slug: string;
  description: string;
  href: string;
  image?: string;
};
export type Differential = { title: string; description: string };
export type OrderingStep = { number: string; title: string; description: string };
export type Promotion = { eyebrow: string; title: string; description: string; href: string };
export type Review = { quote: string; author: string; source?: string };
export type SiteDetails = {
  name: string;
  slogan: string;
  phone: string;
  whatsappUrl: string;
  address: string | null;
  hours: string | null;
  instagram: { label: string; href: string } | null;
  mapUrl: string | null;
};
