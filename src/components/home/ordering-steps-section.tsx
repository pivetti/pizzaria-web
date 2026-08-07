import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { orderingSteps } from "@/data/site";

export function OrderingStepsSection() {
  return (
    <section className="bg-brand-black-soft py-20 text-brand-text sm:py-24 lg:py-28" aria-labelledby="home-ordering-title">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <SectionHeading
            id="home-ordering-title"
            eyebrow="Como funciona"
            title="Seu pedido pronto em três etapas."
            description="O fluxo rápido que você já conhece, agora integrado à identidade da Chefia."
            light
          />
          <div className="lg:pb-1">
            <Button href="/pedido">Montar meu pedido</Button>
          </div>
        </div>

        <ol className="mt-12 grid border-y border-brand-border md:grid-cols-3">
          {orderingSteps.map((step) => (
            <li
              key={step.number}
              className="relative min-h-64 border-b border-brand-border px-1 py-7 last:border-b-0 md:min-h-72 md:border-b-0 md:px-7 md:first:pl-0 md:last:pr-0 md:[&:not(:last-child)]:border-r"
            >
              <span className="font-display text-6xl leading-none text-primary" aria-hidden="true">
                {step.number}
              </span>
              <span className="sr-only">Etapa {step.number}</span>
              <span aria-hidden="true" className="absolute right-6 top-12 h-px w-16 bg-primary/40 md:hidden" />
              <h3 className="mt-10 font-display text-3xl leading-none">{step.title}</h3>
              <p className="mt-4 max-w-sm leading-7 text-brand-text/65">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
