import type { Metadata } from "next";
import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Reservas",
  description: "Informações sobre reservas na Chefia Pizzaria.",
};

export default function ReservationsPage() {
  return (
    <InnerPage
      eyebrow="Planeje seu momento"
      title="Reservas"
      intro="O sistema de reservas da Chefia está em desenvolvimento. Regras, disponibilidade e confirmação serão publicados em uma próxima etapa."
    >
      <div className="card max-w-2xl bg-background p-7">
        <p className="eyebrow">Canal de contato</p>
        <h2 className="mt-3 font-serif text-2xl font-black">Precisa falar conosco?</h2>
        <p className="my-5 leading-7 text-muted">Enquanto isso, entre em contato diretamente pelo WhatsApp.</p>
        <Button href={site.whatsappUrl} external>
          Contato pelo WhatsApp
        </Button>
      </div>
    </InnerPage>
  );
}
