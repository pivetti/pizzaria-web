import Link from "next/link";
import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { publicPageMetadata } from "@/lib/metadata";

export const metadata = publicPageMetadata({
  title: "Privacidade",
  description: "Entenda como os dados informados no site da Chefia Pizzaria são usados para preparar mensagens.",
  path: "/privacidade",
});

export default function PrivacyPage() {
  return (
    <InnerPage
      eyebrow="Transparência"
      title="Privacidade"
      intro="Esta página explica, em linguagem simples, como os dados preenchidos na vitrine são usados para preparar o atendimento pelo WhatsApp."
    >
      <article className="card max-w-4xl space-y-10 bg-background p-6 leading-7 sm:p-8">
        <section aria-labelledby="privacy-site-data">
          <h2 id="privacy-site-data" className="font-serif text-3xl font-black">
            Dados usados no site
          </h2>
          <p className="mt-4 text-muted">
            Quando você monta uma solicitação de pedido ou reserva, os dados preenchidos são usados no navegador para
            organizar a mensagem que será aberta no WhatsApp. Nesta versão, o site não cria uma conta, não registra um
            pedido em banco de dados próprio e não processa pagamentos.
          </p>
          <p className="mt-4 text-muted">
            Informe apenas os dados necessários para o atendimento. Uma reserva usa nome, data, horário, quantidade de
            pessoas e, se você quiser, observações. Um pedido pode usar nome, itens escolhidos e endereço somente quando
            houver uma opção de delivery configurada.
          </p>
        </section>

        <section aria-labelledby="privacy-whatsapp">
          <h2 id="privacy-whatsapp" className="font-serif text-3xl font-black">
            Continuação pelo WhatsApp
          </h2>
          <p className="mt-4 text-muted">
            O site apenas abre o WhatsApp com uma mensagem preparada. Você pode revisar, editar ou desistir antes de
            enviá-la. A mensagem não é enviada automaticamente e sua abertura não confirma pedido ou reserva.
          </p>
          <p className="mt-4 text-muted">
            Depois que você decide continuar pelo WhatsApp, o tratamento das informações ocorre também na plataforma
            WhatsApp/Meta e no atendimento da Chefia Pizzaria, conforme as práticas desses responsáveis.
          </p>
        </section>

        <section aria-labelledby="privacy-external-services">
          <h2 id="privacy-external-services" className="font-serif text-3xl font-black">
            Serviços externos
          </h2>
          <p className="mt-4 text-muted">
            Links como “Como chegar” abrem o Google Maps. Ao acessar um serviço externo, passam a valer também os termos
            e as práticas de privacidade da respectiva plataforma.
          </p>
        </section>

        <section aria-labelledby="privacy-contact">
          <h2 id="privacy-contact" className="font-serif text-3xl font-black">
            Dúvidas sobre seus dados
          </h2>
          <p className="mt-4 text-muted">
            Para esclarecer como uma informação enviada no atendimento é usada ou solicitar suporte, fale diretamente
            com a Chefia pelo canal oficial.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button href={site.whatsappUrl} external>
              Falar com a Chefia
            </Button>
            <Link className="inline-flex min-h-11 items-center font-bold hover:text-primary-strong" href="/termos">
              Ler os termos de uso
            </Link>
          </div>
        </section>
      </article>
    </InnerPage>
  );
}
