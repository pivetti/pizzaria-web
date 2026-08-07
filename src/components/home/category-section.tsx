import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { menuCategories } from "@/data/site";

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
              eyebrow="Escolha por categoria"
              title="Tem espaço para todo tipo de fome."
              description="Comece pelas pizzas, esfihas, combos ou bebidas e encontre o que faz sentido para o seu pedido."
            />
          </div>
          <p className="hidden border-t border-border-strong pt-4 text-right text-xs font-black tracking-[0.18em] text-muted lg:col-span-4 lg:block">
            CARDÁPIO / 04 CATEGORIAS
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {menuCategories.map((category, index) => (
            <Link
              key={category.slug}
              href={category.href}
              className={[
                "group relative isolate flex min-h-64 flex-col overflow-hidden border border-border-strong bg-surface p-6 transition-[background-color,color,border-color] duration-200 hover:border-brand-black hover:bg-brand-black hover:text-brand-text focus-visible:border-brand-black sm:p-8",
                categoryLayout[index],
              ].join(" ")}
              aria-label={`Ver ${category.name.toLocaleLowerCase("pt-BR")} no cardápio`}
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
                  {String(index + 1).padStart(2, "0")} / {category.slug.toUpperCase()}
                </span>
                <h3 className="mt-8 max-w-[9ch] font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.82] tracking-[-0.025em]">
                  {category.name}
                </h3>
                <p className="mt-5 max-w-md text-sm leading-6 text-muted transition-colors duration-200 group-hover:text-brand-text/70 sm:text-base sm:leading-7">
                  {category.description}
                </p>
                <span className="mt-auto inline-flex min-h-11 items-end pt-8 text-sm font-black text-foreground transition-colors duration-200 group-hover:text-primary">
                  Ver cardápio →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
