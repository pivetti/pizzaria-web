import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/data/site";

export function DeliverySection() {
  return (
    <section
      className="border-y border-brand-border bg-brand-black py-20 text-brand-text sm:py-24"
      aria-labelledby="home-delivery-title"
    >
      <Container className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <div className="lg:col-span-7 lg:border-l-4 lg:border-primary lg:py-3 lg:pl-10">
          <p className="eyebrow !text-primary">Canal oficial</p>
          <h2 id="home-delivery-title" className="section-title mt-3 max-w-3xl">
            Fale com a Chefia pelo WhatsApp.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-brand-text/70">
            Use o número {site.phone} para consultar o cardápio e conversar com a equipe. O site não envia nem confirma
            pedidos automaticamente.
          </p>
        </div>

        <div className="relative overflow-hidden border border-brand-border bg-brand-surface p-6 lg:col-span-5 lg:p-8">
          <span
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-48 w-48 rounded-full border-[1.75rem] border-primary/15"
          />
          <p className="relative text-xs font-black tracking-[0.2em] text-primary">COMECE POR AQUI</p>
          <div className="relative mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Button href={site.whatsappUrl} external size="lg">
              Abrir WhatsApp
            </Button>
            <Button href="/contato" variant="light" size="lg">
              Ver contato
            </Button>
          </div>
          <div
            aria-hidden="true"
            className="relative mt-6 flex items-center justify-between gap-3 border-t border-brand-border pt-5 text-[0.62rem] font-black tracking-[0.18em] text-brand-text/55"
          >
            <span>VOCÊ REVISA</span>
            <span className="text-primary">+</span>
            <span>A EQUIPE CONFIRMA</span>
          </div>
        </div>
      </Container>
    </section>
  );
}
