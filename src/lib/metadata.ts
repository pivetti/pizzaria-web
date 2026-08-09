import type { Metadata } from "next";

export function getConfiguredSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return null;

  try {
    return new URL(configured);
  } catch {
    return null;
  }
}

export function getPublicBaseUrl() {
  return getConfiguredSiteUrl() ?? new URL("http://localhost:3000");
}

export function canonicalMetadata(path: string): Pick<Metadata, "alternates"> {
  const baseUrl = getConfiguredSiteUrl();
  return baseUrl ? { alternates: { canonical: new URL(path, baseUrl).toString() } } : {};
}

export function publicPageMetadata({
  description,
  path,
  title,
}: {
  description: string;
  path: string;
  title: string;
}): Metadata {
  const baseUrl = getConfiguredSiteUrl();
  const pageUrl = baseUrl ? new URL(path, baseUrl).toString() : undefined;
  const socialImage = baseUrl ? new URL("/og.png", baseUrl).toString() : undefined;
  const socialTitle = `${title} | Chefia Pizzaria`;

  return {
    title,
    description,
    ...(pageUrl ? { alternates: { canonical: pageUrl } } : {}),
    openGraph: {
      title: socialTitle,
      description,
      type: "website",
      locale: "pt_BR",
      siteName: "Chefia Pizzaria",
      ...(pageUrl ? { url: pageUrl } : {}),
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
      title: socialTitle,
      description,
      ...(socialImage ? { images: [socialImage] } : {}),
    },
  };
}
