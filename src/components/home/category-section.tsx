import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { menuCategories, publishedMenuProducts } from "@/features/order/data/menu";

const categoryLayout = [
  "lg:col-span-7 lg:min-h-[22rem]",
  "lg:col-span-5 lg:min-h-[22rem]",
  "lg:col-span-5 lg:min-h-[18rem]",
  "lg:col-span-7 lg:min-h-[18rem]",
];

export function CategorySection() {
  return (
    <section className="bg-background py-20 sm:py-24 lg:py-28" aria-labelledby="home-categories-title">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHeading
              id="home-categories-title"
              eyebrow="Categorias do cardápio"
              title="Pizzas, esfihas, combos e bebidas."
              description="As categorias já estão organizadas. Produtos e preços aparecem somente depois de confirmados pela Chefia."
            />
          </div>
          <p className="hidden border-t border-border-strong pt-4 text-right text-xs font-black tracking-[0.18em] text-muted lg:col-span-4 lg:block">
            CARDÁPIO / {String(menuCategories.length).padStart(2, "0")} CATEGORIAS
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {menuCategories.map((category, index) => {
            const productCount = publishedMenuProducts.filter(
              (product) => product.categoryId === category.id,
            ).length;

            return <Link
              key={category.id}
              href={productCount > 0 ? `/cardapio#${category.id}` : "/cardapio"}
              className={[
                "group relative isolate flex min-h-64 flex-col overflow-hidden border border-border-strong bg-surface p-6 transition-[background-color,color,border-color] duration-200 hover:border-brand-black hover:bg-brand-black hover:text-brand-text focus-visible:border-brand-black sm:p-8",
                categoryLayout[index],
              ].join(" ")}
              aria-label={`Consultar ${category.name.toLocaleLowerCase("pt-BR")} no cardápio`}
            >
              <span
                aria-hidden="true"
                className="absolute -right-14 -top-14 h-48 w-48 rounded-full border-[2rem] border-primary/20 transition-transform duration-200 motion-safe:group-hover:scale-110 sm:h-56 sm:w-56"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-5 right-5 font-display text-[clamp(5rem,12vw,9rem)] leading-none text-foreground/[0.04] transition-colors duration-200 group-hover:text-primary/[0.09]"
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="relative z-10 flex h-full flex-1 flex-col">
                <span className="text-xs font-black tracking-[0.2em] text-primary-strong group-hover:text-primary">
                  {String(index + 1).padStart(2, "0")} / {category.id.toUpperCase()}
                </span>
                <h3 className="mt-8 max-w-[9ch] font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.82] tracking-[-0.025em]">
                  {category.name}
                </h3>
                <p className="mt-5 max-w-md text-sm leading-6 text-muted transition-colors duration-200 group-hover:text-brand-text/70 sm:text-base sm:leading-7">
                  {categoryAvailabilityLabel(productCount)}
                </p>
                <span className="mt-auto inline-flex min-h-11 items-end pt-8 text-sm font-black text-foreground transition-colors duration-200 group-hover:text-primary">
                  Consultar categoria →
                </span>
              </div>
            </Link>;
          })}
        </div>
      </Container>
    </section>
  );
}

function categoryAvailabilityLabel(count: number) {
  if (count === 0) return "Nenhum produto foi publicado nesta categoria ainda.";
  return `${count} ${count === 1 ? "produto disponível" : "produtos disponíveis"}.`;
}
