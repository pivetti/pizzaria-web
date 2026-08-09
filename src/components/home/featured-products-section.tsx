import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { publishedMenuProducts } from "@/features/order/data/menu";
import { formatPrice } from "@/features/order/lib/calculate-order";

export function FeaturedProductsSection() {
  const products = publishedMenuProducts.slice(0, 4);

  if (products.length === 0) return null;

  return (
    <section
      className="bg-brand-black py-20 text-brand-text sm:py-24 lg:py-28"
      aria-labelledby="home-products-title"
    >
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-16">
        <div className="lg:col-span-4">
          <SectionHeading
            id="home-products-title"
            eyebrow="Cardápio publicado"
            title="Disponível agora"
            description="Os itens desta seleção vêm diretamente do cardápio confirmado da Chefia."
            light
          />
          <div className="mt-8 hidden items-center gap-3 text-xs font-black tracking-[0.2em] text-brand-text/45 lg:flex">
            <span aria-hidden="true" className="h-px w-12 bg-primary" />
            DADOS DO CARDÁPIO
          </div>
        </div>

        <ol className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8">
          {products.map((product, index) => {
            const minimumPrice = product.variants.length
              ? Math.min(...product.variants.map((variant) => variant.price))
              : null;

            return (
              <li key={product.id} className="border-t border-brand-border">
                <Link
                  href={`/cardapio#${product.categoryId}`}
                  aria-label={`Ver ${product.name} no cardápio`}
                  className="group flex min-h-64 flex-col py-6 transition-colors duration-200 hover:border-primary focus-visible:text-primary sm:min-h-72 sm:py-8"
                >
                  {product.imageUrl ? (
                    <div className="relative mb-6 aspect-[2/1] overflow-hidden rounded-xl border border-brand-border bg-brand-surface">
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
                      />
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-black tracking-[0.18em] text-primary">CARDÁPIO</p>
                    <span className="font-display text-3xl leading-none text-brand-text/20" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-7 max-w-[13ch] font-display text-[clamp(2.25rem,4vw,3.75rem)] leading-[0.88] tracking-[-0.02em] text-brand-text transition-colors duration-200 group-hover:text-primary">
                    {product.name}
                  </h3>
                  {product.description ? (
                    <p className="mt-5 max-w-md text-sm leading-6 text-brand-text/65 sm:text-base sm:leading-7">
                      {product.description}
                    </p>
                  ) : null}
                  {minimumPrice !== null ? (
                    <p className="mt-5 font-black text-primary">A partir de {formatPrice(minimumPrice)}</p>
                  ) : null}
                  <span className="mt-auto inline-flex min-h-11 items-end pt-7 text-sm font-black text-brand-text transition-colors duration-200 group-hover:text-primary">
                    Ver no cardápio →
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
