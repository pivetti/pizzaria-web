import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://chefiapizzaria.example"),
  title: {
    default: "Chefia Pizzaria | Pizzas, Esfihas e Delivery",
    template: "%s | Chefia Pizzaria",
  },
  description:
    "Pizzas e esfihas artesanais preparadas com cuidado. Conheça o cardápio da Chefia Pizzaria e faça seu pedido.",
  openGraph: {
    title: "Chefia Pizzaria | Pizzas, Esfihas e Delivery",
    description: "Pizzas e esfihas artesanais preparadas com cuidado.",
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
