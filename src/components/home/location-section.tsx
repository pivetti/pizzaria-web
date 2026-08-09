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
          title={site.hours ? "Localização e horários" : "Onde encontrar a Chefia"}
          description="Consulte o endereço confirmado e trace sua rota até a Chefia Pizzaria."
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
          {site.mapUrl ? (
            <div className="grid min-h-64 place-items-center rounded-2xl border border-brand-border bg-brand-surface p-8 text-center text-brand-text">
              <div>
                <p className="eyebrow !text-primary">Google Maps</p>
                <h3 className="mt-3 font-serif text-3xl font-black">Trace sua rota</h3>
                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-brand-text/70">
                  Abra o endereço da Chefia no mapa para consultar o melhor caminho.
                </p>
                <a
                  className="btn btn-primary mt-6"
                  href={site.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Como chegar
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </div>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
