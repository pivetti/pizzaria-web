import type { Metadata } from "next";
import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { WHATSAPP_URL } from "@/lib/constants";
export const metadata: Metadata = { title: "Reservas" };
export default function ReservationsPage() { return <InnerPage eyebrow="Planeje seu momento" title="Reservas" intro="O sistema de reservas da Chefia está em desenvolvimento. Regras, disponibilidade e confirmação serão publicados em uma próxima etapa."><div className="max-w-2xl rounded-[var(--radius)] border border-border bg-background p-7"><h2 className="font-serif text-2xl font-bold">Precisa falar conosco?</h2><p className="my-5 text-muted">Enquanto isso, entre em contato diretamente pelo WhatsApp.</p><Button href={WHATSAPP_URL} external>Contato pelo WhatsApp</Button></div></InnerPage>; }
