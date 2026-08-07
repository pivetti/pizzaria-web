import { Container } from "@/components/ui/container";
import { differentials } from "@/data/site";

export function DifferentialsSection() {
  return (
    <section className="border-y border-foreground bg-primary py-20 text-foreground sm:py-24" aria-labelledby="home-differentials-title">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="eyebrow !text-foreground">O jeito da Chefia</p>
          <h2 id="home-differentials-title" className="section-title mt-3 max-w-[11ch]">
            Sabor com personalidade e pedido sem complicação.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-foreground/70">
            Uma experiência pensada para valorizar o produto e facilitar cada escolha.
          </p>
        </div>

        <ul className="border-y border-foreground/35 lg:col-span-7">
          {differentials.map((item, index) => (
            <li
              key={item.title}
              className="grid gap-3 border-b border-foreground/25 py-5 last:border-b-0 sm:grid-cols-[4rem_minmax(0,0.85fr)_minmax(0,1.15fr)] sm:items-start sm:gap-5"
            >
              <span className="font-display text-4xl leading-none text-foreground/35" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-2xl leading-none sm:pt-1">{item.title}</h3>
              <p className="text-sm leading-6 text-foreground/70 sm:pt-0.5">{item.description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
