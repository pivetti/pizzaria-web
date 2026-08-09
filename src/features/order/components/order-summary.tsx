"use client";

import { formatPrice } from "../lib/calculate-order";
import type { CartItem, FulfillmentType, OrderTotals } from "../types/order";

type OrderSummaryProps = {
  items: readonly CartItem[];
  fulfillment: FulfillmentType | null;
  totals: OrderTotals;
  whatsappUrl: string | null;
  onQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
};

export function OrderSummary({ items, fulfillment, totals, whatsappUrl, onQuantity, onRemove, onClear }: OrderSummaryProps) {
  return (
    <section aria-labelledby="order-summary-title" className="card overflow-hidden bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <p className="eyebrow">Sua seleção</p>
          <h2 className="mt-1 font-display text-2xl font-black uppercase" id="order-summary-title">Resumo</h2>
        </div>
        {items.length ? <button className="min-h-11 rounded-lg px-2 text-sm font-bold text-danger-strong underline" onClick={onClear} type="button">Limpar</button> : null}
      </div>

      <div className="p-5">
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm leading-6 text-muted">Adicione um produto para começar.</p>
        ) : (
          <ul className="grid gap-5" aria-label="Itens selecionados">
            {items.map((item) => (
              <li className="border-b border-border pb-5 last:border-0 last:pb-0" key={item.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{item.productName}</h3>
                    <p className="mt-1 text-xs text-muted">{item.variantName}</p>
                  </div>
                  <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
                </div>
                {item.selections.filter((selection) => selection.options.length).map((selection) => (
                  <p className="mt-2 text-xs leading-5 text-muted" key={selection.groupId}><strong>{selection.groupName}:</strong> {selection.options.map((option) => option.name).join(", ")}</p>
                ))}
                {item.removedIngredients.length ? <p className="mt-2 text-xs leading-5 text-muted"><strong>Retirar:</strong> {item.removedIngredients.join(", ")}</p> : null}
                {item.notes ? <p className="mt-2 text-xs leading-5 text-muted"><strong>Observação:</strong> {item.notes}</p> : null}
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center rounded-lg border border-border" aria-label={`Quantidade de ${item.productName}`}>
                    <button aria-label={`Diminuir ${item.productName}`} className="grid h-11 w-11 place-items-center font-black" onClick={() => onQuantity(item.id, -1)} type="button">−</button>
                    <span aria-live="polite" className="min-w-8 text-center font-bold">{item.quantity}</span>
                    <button aria-label={`Aumentar ${item.productName}`} className="grid h-11 w-11 place-items-center font-black" onClick={() => onQuantity(item.id, 1)} type="button">+</button>
                  </div>
                  <button className="min-h-11 px-2 text-xs font-bold text-danger-strong underline" onClick={() => onRemove(item.id)} type="button">Remover</button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-6 grid gap-2 border-t border-border pt-5 text-sm">
          <div className="flex justify-between gap-4"><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
          {fulfillment === "DELIVERY" ? (
            <div className="flex justify-between gap-4"><dt>Taxa de entrega</dt><dd>{totals.deliveryFee === null ? "A confirmar" : formatPrice(totals.deliveryFee)}</dd></div>
          ) : null}
          <div className="flex justify-between gap-4 pt-2 text-lg font-black"><dt>Total estimado</dt><dd>{formatPrice(totals.total)}</dd></div>
        </dl>

        {whatsappUrl ? (
          <a className="btn btn-primary mt-5 w-full" href={whatsappUrl} rel="noopener noreferrer" target="_blank">
            Enviar pedido pelo WhatsApp
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        ) : (
          <button aria-disabled="true" className="btn btn-primary mt-5 w-full" disabled type="button">Revise as etapas para continuar</button>
        )}
        <p className="mt-3 text-xs leading-5 text-muted">O envio e a confirmação acontecem no WhatsApp. A equipe ainda confirmará disponibilidade e valor final.</p>
      </div>
    </section>
  );
}
