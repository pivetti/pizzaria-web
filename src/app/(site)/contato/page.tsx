import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { publicPageMetadata } from "@/lib/metadata";

export const metadata = publicPageMetadata({
  title: "Contato",
  description: "Fale com a Chefia Pizzaria pelo WhatsApp e encontre o endereço em Clevelândia - PR.",
  path: "/contato",
});

export default function ContactPage() {
  return (
    <InnerPage
      eyebrow="Fale conosco"
      title="Contato"
      intro="Para pedidos e informações, fale com a Chefia pelo WhatsApp."
    >
      <div className={site.address || site.hours ? "grid gap-6 lg:grid-cols-[1fr_0.8fr]" : "max-w-3xl"}>
        <div className="card bg-background p-7">
          <p className="eyebrow">Atendimento</p>
          <h2 className="mt-3 font-serif text-3xl font-black">Converse com a Chefia</h2>
          <p className="mt-4 max-w-xl leading-7 text-muted">
            Use o canal confirmado abaixo para tirar dúvidas ou falar sobre seu pedido.
          </p>
          <div className="mt-7">
            <Button href={site.whatsappUrl} external>
              WhatsApp: {site.phone}
            </Button>
          </div>
        </div>

        {site.address || site.hours ? (
          <div className="card bg-surface-muted p-7">
            <dl className="space-y-6">
              {site.address ? (
                <div>
                  <dt className="font-bold">Endereço</dt>
                  <dd className="mt-1 leading-7 text-muted">{site.address}</dd>
                </div>
              ) : null}
              {site.hours ? (
                <div>
                  <dt className="font-bold">Horários</dt>
                  <dd className="mt-1 text-muted">{site.hours}</dd>
                </div>
              ) : null}
            </dl>
            {site.mapUrl ? (
              <div className="mt-7">
                <Button href={site.mapUrl} external variant="outline">
                  Como chegar
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </InnerPage>
  );
}
