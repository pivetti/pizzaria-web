export type NavItem = { label: string; href: string };
export type Promotion = { eyebrow: string; title: string; description: string; href: string };
export type Review = { quote: string; author: string; source?: string };
export type SiteDetails = {
  name: string;
  slogan: string;
  phone: string;
  whatsappUrl: string;
  address: string | null;
  addressDetails: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: "BR";
  } | null;
  hours: string | null;
  instagram: { label: string; href: string } | null;
  mapUrl: string | null;
};
