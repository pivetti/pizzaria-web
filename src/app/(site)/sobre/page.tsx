import type { Metadata } from "next";
import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { MediaFrame } from "@/components/ui/media-frame";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Conheça a essência da Chefia Pizzaria.",
};

export default function AboutPage() {
  return (
    <InnerPage
      eyebrow="Nossa história"
      title="Sobre a Chefia"
      intro="Esta página está preparada para receber a história real da Chefia Pizzaria, sua essência e as pessoas por trás de cada receita."
    >
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <MediaFrame
          alt="Equipe ou cozinha da Chefia Pizzaria"
          label="NOSSA HISTÓRIA"
          className="aspect-[5/4] rounded-3xl border border-brand-border"
        />
        <div>
          <p className="eyebrow">Conteúdo provisório</p>
          <h2 className="mt-3 font-serif text-3xl font-black">Uma história que ainda vamos contar</h2>
          <p className="mt-5 leading-8 text-muted">
            Para preservar a autenticidade da marca, não incluímos datas, nomes ou conquistas sem confirmação. Este
            conteúdo será atualizado com as informações oficiais da pizzaria.
          </p>
          <div className="mt-8">
            <Button href="/cardapio" variant="dark">
              Conhecer o cardápio
            </Button>
          </div>
        </div>
      </div>
    </InnerPage>
  );
}
