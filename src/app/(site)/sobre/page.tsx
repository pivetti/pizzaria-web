import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { publicPageMetadata } from "@/lib/metadata";

export const metadata = publicPageMetadata({
  title: "Sobre",
  description: "Conheça a Chefia Pizzaria, suas categorias e os canais oficiais em Clevelândia - PR.",
  path: "/sobre",
});

export default function AboutPage() {
  return (
    <InnerPage
      eyebrow="Chefia Pizzaria"
      title="Sobre a Chefia"
      intro="Pizzas, esfihas e contato direto com a equipe em Clevelândia — PR."
    >
      <div className="grid items-stretch gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div
          className="relative isolate min-h-80 overflow-hidden rounded-[var(--radius-xl)] border border-brand-border bg-brand-black p-7 text-brand-text shadow-md sm:p-10"
          aria-label={`${site.name}. ${site.slogan}`}
        >
          <span aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[2.75rem] border-primary/20" />
          <span aria-hidden="true" className="absolute -bottom-16 -left-14 h-48 w-48 rotate-12 rounded-[2rem] border border-primary/35" />
          <div className="relative flex h-full min-h-64 flex-col justify-between">
            <p className="text-xs font-black tracking-[0.2em] text-primary">CLEVELÂNDIA / PR</p>
            <div>
              <p className="font-display text-[clamp(3.75rem,10vw,7rem)] font-black leading-[0.78] tracking-[-0.03em]">
                CHEFIA
              </p>
              <p className="mt-4 text-xs font-black tracking-[0.2em] text-primary">PIZZAS • ESFIHAS</p>
            </div>
            <p className="border-t border-brand-border pt-4 text-sm font-bold text-brand-text/70">{site.slogan}</p>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <p className="eyebrow">Chefia Pizzaria</p>
          <h2 className="mt-3 max-w-xl font-display text-4xl font-black uppercase leading-[0.92] sm:text-5xl">
            Pizzas e esfihas em Clevelândia
          </h2>
          <p className="mt-6 max-w-2xl leading-8 text-muted">
            Encontre a Chefia no Centro de Clevelândia, consulte o cardápio publicado e fale diretamente com a equipe
            pelo WhatsApp oficial.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/cardapio" variant="dark">
              Consultar cardápio
            </Button>
            <Button href={site.whatsappUrl} external variant="outline">
              WhatsApp {site.phone}
            </Button>
          </div>
        </div>
      </div>

      <dl className="mt-12 grid gap-5 md:grid-cols-2">
        <div className="card bg-background p-6 sm:p-7">
          <dt className="eyebrow">Onde estamos</dt>
          <dd className="mt-3 text-lg font-bold leading-7">{site.address}</dd>
          {site.mapUrl ? (
            <a
              className="mt-5 inline-flex min-h-11 items-center font-bold underline decoration-primary underline-offset-4 hover:text-primary-strong"
              href={site.mapUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Como chegar
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          ) : null}
        </div>
        <div className="card bg-background p-6 sm:p-7">
          <dt className="eyebrow">Contato oficial</dt>
          <dd className="mt-3 text-lg font-bold">{site.phone}</dd>
          <p className="mt-3 text-sm leading-6 text-muted">
            Use o WhatsApp para consultar informações diretamente com a equipe da Chefia.
          </p>
        </div>
      </dl>
    </InnerPage>
  );
}
