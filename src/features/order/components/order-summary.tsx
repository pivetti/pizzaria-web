"use client";

import { useId } from "react";
import { formatPrice } from "../lib/calculate-order";
import type {
  CartItem,
  Customer,
  FulfillmentType,
  OrderTotals,
  Payment,
} from "../types/order";

type OrderSummaryProps = {
  fulfillment: FulfillmentType | null;
  items: CartItem[];
  customer: Customer;
  payment: Payment;
  totals: OrderTotals;
  canConfirm: boolean;
  loading: boolean;
  onConfirm: () => void;
  onQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
};

export function OrderSummary({
  fulfillment,
  items,
  customer,
  payment,
  totals,
  canConfirm,
  loading,
  onConfirm,
  onQuantity,
  onRemove,
  onClear,
}: OrderSummaryProps) {
  const titleId = useId();

  return (
    <section className="card overflow-hidden" aria-labelledby={titleId}>
      <header className="flex min-h-24 items-center justify-between gap-4 bg-dark px-5 py-4 text-brand-text">
        <div>
          <h2 id={titleId} className="font-display text-2xl font-black uppercase leading-none">
            Seu pedido
          </h2>
          <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-primary">
            Em andamento
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="min-h-11 rounded-[var(--radius-md)] px-3 text-sm font-bold text-danger hover:bg-danger/10"
          >
            Limpar
          </button>
        )}
      </header>

      <div className="p-5">
        {items.length === 0 ? (
          <p className="my-4 rounded-[var(--radius-md)] bg-surface-muted p-5 text-sm text-muted">
            Seu pedido ainda está vazio.
          </p>
        ) : (
          <ul className="my-1 max-h-72 space-y-4 overflow-auto pr-1">
            {items.map((item) => (
              <li key={item.id} className="border-b border-border pb-4">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold">
                      {item.quantity}× {item.productName}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {[item.variantName, ...item.flavors, ...item.options]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>
                  <b className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</b>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <button
                    type="button"
                    aria-label={`Diminuir ${item.productName}`}
                    onClick={() => onQuantity(item.id, -1)}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border-strong bg-surface font-bold hover:border-primary hover:bg-warning-soft"
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center font-bold" aria-live="polite">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Aumentar ${item.productName}`}
                    onClick={() => onQuantity(item.id, 1)}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border-strong bg-surface font-bold hover:border-primary hover:bg-warning-soft"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="ml-auto min-h-11 rounded-[var(--radius-sm)] px-2 font-bold text-danger-strong hover:bg-danger-soft max-[359px]:ml-0 max-[359px]:basis-full"
                  >
                    Remover
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
          <Row
            label="Recebimento"
            value={
              fulfillment === "DELIVERY"
                ? "Delivery"
                : fulfillment === "PICKUP"
                  ? "Retirada"
                  : "—"
            }
          />
          <Row label="Cliente" value={customer.name || "—"} />
          <Row label="Itens" value={String(totals.itemCount)} />
          <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
          <Row label="Taxa de entrega" value={formatPrice(totals.deliveryFee)} />
          <Row label="Desconto" value={formatPrice(totals.discount)} />
          <Row label="Pagamento" value={payment.method || "—"} />
          <div className="flex items-end justify-between gap-4 rounded-[var(--radius-md)] bg-primary px-4 py-3 text-primary-foreground">
            <dt className="font-black uppercase">Total</dt>
            <dd className="font-display text-2xl font-black">{formatPrice(totals.total)}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={onConfirm}
          disabled={!canConfirm || loading}
          aria-busy={loading}
          className="btn btn-primary mt-6 w-full disabled:cursor-not-allowed"
        >
          <span aria-live="polite">{loading ? "Confirmando..." : "Confirmar pedido"}</span>
        </button>
        <p className="mt-3 text-center text-xs leading-5 text-muted">
          Nenhuma cobrança será realizada nesta etapa.
        </p>
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
