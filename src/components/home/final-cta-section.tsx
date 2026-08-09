import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/data/site";

export function FinalCtaSection() {
  return (
    <section className="overflow-hidden border-b border-foreground bg-primary py-16 text-foreground sm:py-20" aria-labelledby="home-final-cta-title">
      <Container className="relative grid items-center gap-10 lg:grid-cols-12">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full border-[3rem] border-foreground/[0.08]"
        />
        <div className="relative z-10 lg:col-span-9">
          <p className="eyebrow !text-foreground">Comece por aqui</p>
          <h2 id="home-final-cta-title" className="section-title mt-3 max-w-3xl">
            Consulte o cardápio ou fale com a Chefia.
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-foreground/75">
            Veja o que já foi publicado ou converse com a equipe pelo WhatsApp {site.phone}.
          </p>
        </div>
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row lg:col-span-3 lg:flex-col lg:justify-self-end">
          <Button href="/cardapio" variant="dark" size="lg">
            Ver cardápio
          </Button>
          <Button href={site.whatsappUrl} external variant="outline" size="lg">
            Abrir WhatsApp
          </Button>
        </div>
      </Container>
    </section>
  );
}
