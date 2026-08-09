import Link from "next/link";
import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { publicPageMetadata } from "@/lib/metadata";

export const metadata = publicPageMetadata({
  title: "Termos de uso",
  description: "Conheça as condições de uso da vitrine e do atendimento da Chefia Pizzaria pelo WhatsApp.",
  path: "/termos",
});

export default function TermsPage() {
  return (
    <InnerPage
      eyebrow="Uso da vitrine"
      title="Termos de uso"
      intro="A vitrine ajuda você a conhecer a Chefia e preparar solicitações para o WhatsApp, sem processar pedidos, reservas ou pagamentos automaticamente."
    >
      <article className="card max-w-4xl space-y-10 bg-background p-6 leading-7 sm:p-8">
        <section aria-labelledby="terms-purpose">
          <h2 id="terms-purpose" className="font-serif text-3xl font-black">
            Finalidade do site
          </h2>
          <p className="mt-4 text-muted">
            Este site é uma vitrine institucional da Chefia Pizzaria. Ele apresenta informações confirmadas e pode
            organizar uma mensagem para iniciar o atendimento no WhatsApp. Não há cadastro de cliente, criação
            transacional de pedido ou pagamento online nesta versão.
          </p>
        </section>

        <section aria-labelledby="terms-orders">
          <h2 id="terms-orders" className="font-serif text-3xl font-black">
            Solicitações de pedido
          </h2>
          <p className="mt-4 text-muted">
            Abrir o WhatsApp não envia nem confirma o pedido. Você precisa revisar e enviar a mensagem na plataforma. A
            equipe da Chefia confirmará pelo atendimento a disponibilidade dos itens, a modalidade possível, o prazo e
            o valor final.
          </p>
          <p className="mt-4 text-muted">
            Qualquer total exibido no navegador é uma estimativa baseada nos itens configurados naquele momento e não
            representa cobrança ou pagamento aprovado.
          </p>
        </section>

        <section aria-labelledby="terms-reservations">
          <h2 id="terms-reservations" className="font-serif text-3xl font-black">
            Solicitações de reserva
          </h2>
          <p className="mt-4 text-muted">
            O formulário apenas prepara uma solicitação para o WhatsApp. A reserva depende da resposta da equipe e só
            estará confirmada quando a Chefia informar isso no atendimento.
          </p>
        </section>

        <section aria-labelledby="terms-external-services">
          <h2 id="terms-external-services" className="font-serif text-3xl font-black">
            Plataformas externas
          </h2>
          <p className="mt-4 text-muted">
            WhatsApp e Google Maps são serviços externos. Ao continuar por esses links, o uso também fica sujeito aos
            termos e às práticas das respectivas plataformas.
          </p>
        </section>

        <section aria-labelledby="terms-contact">
          <h2 id="terms-contact" className="font-serif text-3xl font-black">
            Atendimento
          </h2>
          <p className="mt-4 text-muted">
            Em caso de dúvida sobre uma solicitação, confirme as informações diretamente com a Chefia pelo WhatsApp
            oficial: {site.phone}.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button href={site.whatsappUrl} external>
              Falar com a Chefia
            </Button>
            <Link className="inline-flex min-h-11 items-center font-bold hover:text-primary-strong" href="/privacidade">
              Ler a política de privacidade
            </Link>
          </div>
        </section>
      </article>
    </InnerPage>
  );
}
