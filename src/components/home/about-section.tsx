import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export function AboutSection() {
  return (
    <section className="bg-background py-20 sm:py-24 lg:py-28" aria-labelledby="home-about-title">
      <Container className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <SectionHeading
            id="home-about-title"
            eyebrow="Nossa essência"
            title="Quem é a Chefia?"
            description="A Chefia reúne preparo artesanal, ingredientes bem escolhidos e o prazer de compartilhar. Este texto é provisório e será substituído pela história real da pizzaria."
          />
          <div className="mt-8">
            <Button href="/sobre" variant="dark">
              Conheça a Chefia
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[38rem] pb-2 pr-2 sm:pb-3 sm:pr-3 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-0 right-2 top-0 translate-x-2 translate-y-2 rounded-2xl border border-foreground bg-primary sm:bottom-3 sm:right-3 sm:translate-x-3 sm:translate-y-3"
          />
          <div
            aria-hidden="true"
            className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-brand-border bg-brand-black p-6 text-brand-text shadow-md sm:p-8"
          >
            <div className="flex items-center justify-between gap-5 border-b border-brand-border pb-4 text-[0.62rem] font-black tracking-[0.2em] text-primary">
              <span>CHEFIA PIZZARIA</span>
              <span>BASTIDORES / 01</span>
            </div>
            <div className="relative z-10 mt-8 max-w-[11ch] font-display text-[clamp(2.65rem,7vw,5.75rem)] leading-[0.8] tracking-[-0.03em]">
              <span className="block">PREPARO.</span>
              <span className="block text-primary">INGREDIENTES.</span>
              <span className="block">COMPARTILHAR.</span>
            </div>
            <span className="absolute -bottom-20 -right-16 h-72 w-72 rounded-full border-[2.75rem] border-primary/25" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-5 border-t border-brand-border pt-4 text-[0.6rem] font-black tracking-[0.18em] sm:bottom-8 sm:left-8 sm:right-8">
              <span>PIZZAS + ESFIHAS</span>
              <span className="text-primary">FEITO COM CUIDADO</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
