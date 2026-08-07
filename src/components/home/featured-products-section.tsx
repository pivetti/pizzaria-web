import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { featuredProducts } from "@/data/site";

export function FeaturedProductsSection() {
  return (
    <section className="bg-brand-black py-20 text-brand-text sm:py-24 lg:py-28" aria-labelledby="home-products-title">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-16">
        <div className="lg:col-span-4">
          <SectionHeading
            id="home-products-title"
            eyebrow="Do forno para a mesa"
            title="Sabores em destaque"
            description="Uma amostra provisória do cardápio. Valores e opções completas serão exibidos quando forem confirmados."
            light
          />
          <div className="mt-8 hidden items-center gap-3 text-xs font-black tracking-[0.2em] text-brand-text/45 lg:flex">
            <span aria-hidden="true" className="h-px w-12 bg-primary" />
            SELEÇÃO DA CHEFIA
          </div>
        </div>

        <ol className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8">
          {featuredProducts.map((product, index) => (
            <li key={product.name} className="border-t border-brand-border">
              <Link
                href={product.href}
                aria-label={`Ver ${product.name} no cardápio`}
                className="group flex min-h-64 flex-col py-6 transition-colors duration-200 hover:border-primary focus-visible:text-primary sm:min-h-72 sm:py-8"
            >
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-black tracking-[0.18em] text-primary">{product.category}</p>
                  <span className="font-display text-3xl leading-none text-brand-text/20" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-8 max-w-[13ch] font-display text-[clamp(2.25rem,4vw,3.75rem)] leading-[0.88] tracking-[-0.02em] text-brand-text transition-colors duration-200 group-hover:text-primary">
                  {product.name}
                </h3>
                <p className="mt-5 max-w-md text-sm leading-6 text-brand-text/60 sm:text-base sm:leading-7">
                  {product.description}
                </p>
                {product.priceLabel ? <p className="mt-5 font-black text-primary">{product.priceLabel}</p> : null}
                <span
                  className="mt-auto inline-flex min-h-11 items-end pt-7 text-sm font-black text-brand-text transition-colors duration-200 group-hover:text-primary"
                >
                  Ver no cardápio →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
