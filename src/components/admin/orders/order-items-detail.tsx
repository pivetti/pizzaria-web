import type { OrderItem } from "@/features/admin/types";
import {
  formatCurrency,
  formatPercentage,
} from "@/features/admin/utils/format";

export function OrderItemsDetail({
  items,
  highContrast = false,
}: {
  readonly items: ReadonlyArray<OrderItem>;
  readonly highContrast?: boolean;
}) {
  const surface = highContrast
    ? "border-admin-border bg-admin-surface-elevated text-admin-text"
    : "border-admin-border bg-admin-surface text-admin-text";
  const muted = highContrast ? "text-admin-muted" : "text-admin-muted";
  const inset = highContrast
    ? "border-admin-border bg-admin-bg/50"
    : "border-admin-border bg-admin-surface-muted";

  return (
    <ol className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className={`rounded-xl border p-4 ${surface}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-bold">
                {item.quantity}× {item.productName}
              </h3>
              <p className={`mt-1 text-sm ${muted}`}>
                {[item.variantName, item.sku ? `SKU ${item.sku}` : null]
                  .filter(Boolean)
                  .join(" · ") || "Sem variação"}
              </p>
            </div>
            <div className="text-right text-sm">
              <p className={muted}>{formatCurrency(item.unitPrice)} cada</p>
              <p className="mt-1 font-bold">{formatCurrency(item.totalPrice)}</p>
            </div>
          </div>

          {item.flavors.length > 0 ? (
            <section className={`mt-3 rounded-lg border p-3 ${inset}`}>
              <h4 className="text-xs font-bold uppercase tracking-wide">Sabores e frações</h4>
              <ul className="mt-2 space-y-1 text-sm">
                {item.flavors.map((flavor) => (
                  <li key={flavor.flavorId} className="flex flex-wrap justify-between gap-2">
                    <span>
                      {flavor.name} · {formatPercentage(flavor.fraction, true)}
                    </span>
                    <span className={muted}>
                      {flavor.priceAdjustment > 0
                        ? `+ ${formatCurrency(flavor.priceAdjustment)}`
                        : "Sem acréscimo"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {item.options.length > 0 ? (
            <section className={`mt-3 rounded-lg border p-3 ${inset}`}>
              <h4 className="text-xs font-bold uppercase tracking-wide">Bordas e adicionais</h4>
              <ul className="mt-2 space-y-1 text-sm">
                {item.options.map((option) => (
                  <li
                    key={`${option.optionGroupId}-${option.optionId}`}
                    className="flex flex-wrap justify-between gap-2"
                  >
                    <span>
                      {option.optionGroupName}: {option.quantity}× {option.optionName}
                    </span>
                    <span className={muted}>
                      {option.unitPrice > 0
                        ? `+ ${formatCurrency(option.unitPrice * option.quantity)}`
                        : "Incluso"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {item.removedIngredients.length > 0 ? (
            <div className={`mt-3 rounded-lg border p-3 text-sm ${inset}`}>
              <strong>Remover:</strong> {item.removedIngredients.join(", ")}
            </div>
          ) : null}

          {item.notes ? (
            <div
              className={`mt-3 rounded-lg border p-3 text-sm ${
                highContrast
                  ? "border-warning/40 bg-warning/15 text-warning"
                  : "border-warning/30 bg-warning/10 text-warning"
              }`}
            >
              <strong>Observação do item:</strong> {item.notes}
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
