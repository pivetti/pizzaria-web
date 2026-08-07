"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WHATSAPP_URL } from "@/lib/constants";
import { formatPrice } from "../lib/calculate-order";
import { loadConfirmedOrder } from "../lib/order-storage";
import type { ConfirmedOrder as ConfirmedOrderType } from "../types/order";

export function ConfirmedOrder() {
  const [order, setOrder] = useState<ConfirmedOrderType | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOrder(loadConfirmedOrder());
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="container-site py-12 sm:py-20">
      <section className="card mx-auto max-w-2xl overflow-hidden text-center" aria-labelledby="confirmed-title">
        <div className="bg-dark px-6 py-9 text-brand-text sm:px-10">
          <span
            aria-hidden="true"
            className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-success text-4xl font-black text-dark"
          >
            ✓
          </span>
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[.18em] text-primary">
            Confirmação provisória
          </p>
          <h1 id="confirmed-title" className="mt-2 font-display text-4xl font-black uppercase leading-none sm:text-5xl">
            Pedido recebido
          </h1>
        </div>

        <div className="p-6 sm:p-10">
          {!loaded ? (
            <p className="rounded-[var(--radius-md)] border border-border bg-surface-muted p-4 text-muted" role="status">
              Carregando o resumo do pedido...
            </p>
          ) : order ? (
            <>
              <p className="text-lg">
                Número do pedido:{" "}
                <b className="rounded-[var(--radius-sm)] bg-primary px-2 py-1 text-primary-foreground">
                  {order.orderNumber}
                </b>
              </p>
              <div className="mt-8 rounded-[var(--radius-lg)] border border-border bg-surface-muted p-5 text-left">
                <h2 className="font-display text-2xl font-black uppercase">Resumo</h2>
                <ul className="mt-4 space-y-3">
                  {order.cartItems.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 border-b border-border pb-3">
                      <span className="min-w-0">
                        {item.quantity}× {item.productName}
                        <small className="mt-1 block text-muted">
                          {[item.variantName, ...item.flavors].join(" • ")}
                        </small>
                      </span>
                      <b className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</b>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-end justify-between gap-4 rounded-[var(--radius-md)] bg-primary px-4 py-3 text-primary-foreground">
                  <b className="uppercase">Total</b>
                  <b className="font-display text-2xl font-black">{formatPrice(order.total)}</b>
                </div>
              </div>
            </>
          ) : (
            <p className="rounded-[var(--radius-md)] border border-danger bg-danger-soft p-4 text-foreground">
              Não foi possível recuperar o resumo neste dispositivo.
            </p>
          )}

          <p className="mt-7 text-sm leading-6 text-muted">
            Esta é uma simulação local. A criação real do pedido, pagamento e envio para a
            pizzaria serão implementados posteriormente.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/" className="btn btn-primary">
              Voltar ao início
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              Falar no WhatsApp
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
