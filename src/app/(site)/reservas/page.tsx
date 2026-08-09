import { InnerPage } from "@/components/layout/inner-page";
import { publicPageMetadata } from "@/lib/metadata";
import { ReservationForm } from "./reservation-form";

export const metadata = publicPageMetadata({
  title: "Reservas",
  description: "Solicite uma reserva na Chefia Pizzaria pelo WhatsApp e aguarde a confirmação da equipe.",
  path: "/reservas",
});

export default function ReservationsPage() {
  return (
    <InnerPage
      eyebrow="Planeje seu momento"
      title="Solicite uma reserva"
      intro="Preencha os dados para preparar uma mensagem no WhatsApp. A reserva só estará confirmada depois do retorno da equipe da Chefia."
    >
      <div className="max-w-3xl">
        <div className="mb-7">
          <p className="eyebrow">Solicitação pelo WhatsApp</p>
          <h2 className="mt-3 font-serif text-3xl font-black">Informe os dados da reserva</h2>
        </div>
        <ReservationForm />
      </div>
    </InnerPage>
  );
}
