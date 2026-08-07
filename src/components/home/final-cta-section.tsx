import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function FinalCtaSection() {
  return (
    <section className="overflow-hidden border-b border-foreground bg-primary py-16 text-foreground sm:py-20" aria-labelledby="home-final-cta-title">
      <Container className="relative grid items-center gap-10 lg:grid-cols-12">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full border-[3rem] border-foreground/[0.08]"
        />
        <div className="relative z-10 lg:col-span-9">
          <p className="eyebrow !text-foreground">A Chefia está chamando</p>
          <h2 id="home-final-cta-title" className="section-title mt-3 max-w-3xl">
            Seu próximo pedido já tem chefe.
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-foreground/75">
            Monte seu pedido em poucos passos e escolha entre delivery ou retirada.
          </p>
        </div>
        <div className="relative z-10 lg:col-span-3 lg:justify-self-end">
          <Button href="/pedido" variant="dark" size="lg">
            Pedir agora
          </Button>
        </div>
      </Container>
    </section>
  );
}
