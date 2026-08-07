import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const display = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: "800",
});

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const metadataBase = configuredSiteUrl ? new URL(configuredSiteUrl) : undefined;
const socialImage = metadataBase ? new URL("/og.png", metadataBase).toString() : undefined;

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "Chefia Pizzaria | Pizzas, Esfihas e Delivery",
    template: "%s | Chefia Pizzaria",
  },
  description:
    "Pizzas e esfihas preparadas com cuidado. Monte seu pedido na Chefia Pizzaria e escolha entre delivery ou retirada.",
  openGraph: {
    title: "Chefia Pizzaria | Pizzas, Esfihas e Delivery",
    description:
      "Pizzas e esfihas preparadas com cuidado. Monte seu pedido e escolha entre delivery ou retirada.",
    type: "website",
    locale: "pt_BR",
    ...(socialImage
      ? {
          images: [
            {
              url: socialImage,
              width: 1731,
              height: 909,
              alt: "Chefia Pizzaria — Aqui, o sabor é quem manda.",
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "Chefia Pizzaria | Pizzas, Esfihas e Delivery",
    description: "Pizzas e esfihas preparadas com cuidado. Delivery ou retirada.",
    ...(socialImage ? { images: [socialImage] } : {}),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
