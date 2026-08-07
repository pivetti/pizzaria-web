import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { homeSections, reviews } from "@/data/site";

export function ReviewsSection() {
  if (!homeSections.reviews || reviews.length === 0) return null;

  return (
    <section className="section-space bg-surface-muted" aria-labelledby="home-reviews-title">
      <Container>
        <SectionHeading id="home-reviews-title" eyebrow="Avaliações" title="O que dizem sobre a Chefia" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <figure key={`${review.author}-${review.quote}`} className="card bg-surface p-6">
              <blockquote className="leading-7 text-foreground">“{review.quote}”</blockquote>
              <figcaption className="mt-5 text-sm font-bold text-muted">
                {review.author}
                {review.source ? ` · ${review.source}` : ""}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
