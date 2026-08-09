import type { MetadataRoute } from "next";
import { getPublicBaseUrl } from "@/lib/metadata";

const publicRoutes = [
  "/",
  "/cardapio",
  "/pedido",
  "/sobre",
  "/reservas",
  "/contato",
  "/privacidade",
  "/termos",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicBaseUrl();

  return publicRoutes.map((path) => ({
    url: new URL(path, baseUrl).toString(),
  }));
}
