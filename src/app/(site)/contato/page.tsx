import type { Metadata } from "next";
import { InnerPage } from "@/components/layout/inner-page";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Contato" };
export default function ContactPage() { return <InnerPage eyebrow="Fale conosco" title="Contato" intro="Para pedidos e informações, fale com a Chefia pelo WhatsApp."><div className="grid gap-6 lg:grid-cols-2"><dl className="space-y-6 rounded-[var(--radius)] border border-border bg-background p-7"><div><dt className="font-bold">WhatsApp</dt><dd className="text-muted">{site.phone}</dd></div><div><dt className="font-bold">Endereço</dt><dd className="text-muted">{site.address}</dd></div><div><dt className="font-bold">Horário</dt><dd className="text-muted">{site.hours}</dd></div></dl><div className="placeholder-grid grid min-h-72 place-items-center rounded-[var(--radius)] text-center text-white/55">Mapa futuro</div></div></InnerPage>; }
