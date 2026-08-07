import type { Metadata } from "next";
import Link from "next/link";
import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { menuCategories } from "@/data/site";

export const metadata: Metadata = {
  title: "Cardápio",
  description: "Conheça as categorias do cardápio da Chefia Pizzaria e comece seu pedido.",
};

export default function MenuPage() {
  return (
    <InnerPage
      eyebrow="Sabores da Chefia"
      title="Cardápio"
      intro="O cardápio completo receberá sabores, tamanhos e valores assim que essas informações forem confirmadas."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {menuCategories.map((category) => (
          <article
            id={category.slug}
            className="card scroll-mt-28 bg-background p-6"
            key={category.slug}
          >
            <p className="eyebrow">Categoria</p>
            <h2 className="mt-3 font-serif text-3xl font-black">{category.name}</h2>
            <p className="mt-4 text-sm leading-6 text-muted">{category.description}</p>
            <Link
              href="/pedido"
              className="mt-5 inline-flex min-h-11 items-center text-sm font-black text-foreground hover:text-primary-strong"
            >
              Montar pedido →
            </Link>
          </article>
        ))}
      </div>
      <div className="card card-dark mt-10 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-serif text-2xl font-black">Pronto para escolher?</h2>
          <p className="mt-2 text-sm leading-6 text-brand-text/70">Monte seu pedido usando o fluxo rápido da Chefia.</p>
        </div>
        <div className="mt-5 shrink-0 sm:mt-0">
          <Button href="/pedido">Pedir agora</Button>
        </div>
      </div>
    </InnerPage>
  );
}
