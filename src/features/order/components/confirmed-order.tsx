"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { WHATSAPP_URL } from "@/lib/constants";
import { formatPrice } from "../lib/calculate-order";
import { loadConfirmedOrder } from "../lib/order-storage";
import type { ConfirmedOrder as ConfirmedOrderType } from "../types/order";
export function ConfirmedOrder() {
  const [order, setOrder] = useState<ConfirmedOrderType | null>(null);
  useEffect(() => { const timer = window.setTimeout(() => setOrder(loadConfirmedOrder()), 0); return () => window.clearTimeout(timer); }, []);
  return <div className="container-site py-16 sm:py-24"><div className="mx-auto max-w-2xl rounded-3xl border border-border bg-surface p-6 text-center shadow-sm sm:p-10"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#26734d] text-4xl text-white">✓</span><p className="eyebrow mt-6">Confirmação provisória</p><h1 className="section-title mt-2">Pedido recebido</h1>{order ? <><p className="mt-4 text-lg">Número do pedido: <b>{order.orderNumber}</b></p><div className="mt-8 rounded-2xl bg-background p-5 text-left"><h2 className="font-serif text-2xl font-bold">Resumo</h2><ul className="mt-4 space-y-3">{order.cartItems.map(item => <li key={item.id} className="flex justify-between gap-4 border-b border-border pb-3"><span>{item.quantity}× {item.productName}<small className="block text-muted">{[item.variantName, ...item.flavors].join(" • ")}</small></span><b>{formatPrice(item.unitPrice * item.quantity)}</b></li>)}</ul><div className="mt-4 flex justify-between text-xl"><b>Total</b><b>{formatPrice(order.total)}</b></div></div></> : <p className="mt-5 text-muted">Não foi possível recuperar o resumo neste dispositivo.</p>}<p className="mt-7 text-sm leading-6 text-muted">Esta é uma simulação local. A criação real do pedido, pagamento e envio para a pizzaria serão implementados posteriormente.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center"><Link href="/" className="btn btn-primary">Voltar ao início</Link><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Falar no WhatsApp</a></div></div></div>;
}
