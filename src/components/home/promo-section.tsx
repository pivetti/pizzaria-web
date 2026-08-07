import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { homeSections, promotion } from "@/data/site";

export function PromoSection() {
  if (!homeSections.promotion || !promotion) return null;

  return (
    <section className="bg-primary py-14 text-foreground">
      <Container className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow !text-foreground">{promotion.eyebrow}</p>
          <h2 className="section-title mt-3">{promotion.title}</h2>
          <p className="mt-4 max-w-2xl leading-7 text-foreground/75">{promotion.description}</p>
        </div>
        <Button href={promotion.href} variant="dark">
          Ver oferta
        </Button>
      </Container>
    </section>
  );
}
