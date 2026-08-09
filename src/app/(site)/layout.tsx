import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { site } from "@/data/site";
import { getConfiguredSiteUrl } from "@/lib/metadata";

const siteUrl = getConfiguredSiteUrl();
const restaurantStructuredData = site.addressDetails
  ? {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: site.name,
      telephone: site.phone,
      address: {
        "@type": "PostalAddress",
        ...site.addressDetails,
      },
      ...(siteUrl ? { url: siteUrl.toString() } : {}),
    }
  : null;

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {restaurantStructuredData ? (
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(restaurantStructuredData).replace(/</g, "\\u003c"),
          }}
          type="application/ld+json"
        />
      ) : null}
      <Header />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
