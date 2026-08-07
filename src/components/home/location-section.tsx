import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { homeSections, site } from "@/data/site";

export function LocationSection() {
  if (!homeSections.location || (!site.address && !site.hours)) return null;

  return (
    <section className="section-space bg-surface" aria-labelledby="home-location-title">
      <Container>
        <SectionHeading
          id="home-location-title"
          eyebrow="Onde estamos"
          title="Localização e horários"
          description="Confira as informações oficiais antes de visitar a Chefia."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <dl className="card space-y-6 bg-background p-7">
            {site.address ? (
              <div>
                <dt className="text-sm font-bold">Endereço</dt>
                <dd className="mt-1 text-muted">{site.address}</dd>
              </div>
            ) : null}
            {site.hours ? (
              <div>
                <dt className="text-sm font-bold">Horários</dt>
                <dd className="mt-1 text-muted">{site.hours}</dd>
              </div>
            ) : null}
          </dl>
          <div className="grid min-h-64 place-items-center rounded-2xl border border-brand-border bg-brand-surface p-8 text-center text-brand-text">
            {site.mapUrl ? (
              <a
                className="btn btn-primary"
                href={site.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir no mapa
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : (
              <p className="max-w-sm text-sm leading-6 text-brand-text/65">
                O link oficial do mapa será publicado após a confirmação da localização.
              </p>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
