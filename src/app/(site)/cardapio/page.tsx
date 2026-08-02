import type { Metadata } from "next";
import { InnerPage } from "@/components/layout/inner-page";
export const metadata: Metadata = { title: "Cardápio" };
export default function MenuPage() { return <InnerPage eyebrow="Sabores da Chefia" title="Cardápio" intro="Nosso cardápio completo será cadastrado posteriormente com sabores, tamanhos e valores confirmados."><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{["Pizzas", "Esfihas", "Bebidas"].map(x => <article className="rounded-[var(--radius)] border border-border bg-background p-7" key={x}><p className="eyebrow">Categoria provisória</p><h2 className="mt-3 font-serif text-3xl font-bold">{x}</h2><p className="mt-4 text-muted">Itens em breve.</p></article>)}</div></InnerPage>; }
