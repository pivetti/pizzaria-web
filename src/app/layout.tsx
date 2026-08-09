import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { canonicalMetadata, getConfiguredSiteUrl } from "@/lib/metadata";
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

const metadataBase = getConfiguredSiteUrl() ?? undefined;
const socialImage = metadataBase ? new URL("/og.png", metadataBase).toString() : undefined;

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "Chefia Pizzaria | Pizzas e Esfihas em Clevelândia - PR",
    template: "%s | Chefia Pizzaria",
  },
  description:
    "Conheça a Chefia Pizzaria em Clevelândia - PR, consulte o cardápio disponível, encontre o endereço e fale com a equipe pelo WhatsApp.",
  ...canonicalMetadata("/"),
  openGraph: {
    title: "Chefia Pizzaria | Pizzas e Esfihas em Clevelândia - PR",
    description:
      "Conheça a Chefia Pizzaria em Clevelândia - PR, encontre o endereço e fale com a equipe pelo WhatsApp.",
    type: "website",
    locale: "pt_BR",
    siteName: "Chefia Pizzaria",
    ...(metadataBase ? { url: metadataBase } : {}),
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
    title: "Chefia Pizzaria | Pizzas e Esfihas em Clevelândia - PR",
    description: "Conheça a Chefia Pizzaria em Clevelândia - PR e fale com a equipe pelo WhatsApp.",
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
