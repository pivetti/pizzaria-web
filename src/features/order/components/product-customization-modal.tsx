"use client";

import { useEffect, useRef, useState } from "react";
import { calculatePizzaPrice, formatPrice } from "../lib/calculate-order";
import type { CartItem, MenuProduct } from "../types/order";

const focusableSelector =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProductCustomizationModal({
  product,
  onClose,
  onAdd,
}: {
  product: MenuProduct;
  onClose: () => void;
  onAdd: (item: CartItem) => void;
}) {
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [flavors, setFlavors] = useState<string[]>([
    product.optionGroups.find((group) => group.id === "flavors")?.options[0]?.id ?? "",
  ]);
  const [crust, setCrust] = useState("none");
  const [extras, setExtras] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      removeEventListener("keydown", key);
      previousFocus?.focus();
    };
  }, [onClose]);

  const optionIds = [crust, ...extras];
  const unitPrice = calculatePizzaPrice(product, variantId, flavors, optionIds);
  const toggleFlavor = (id: string) =>
    setFlavors((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : current.length < 2
          ? [...current, id]
          : current,
    );
  const toggleExtra = (id: string) =>
    setExtras((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  const names = (group: string, ids: string[]) =>
    product.optionGroups
      .find((optionGroup) => optionGroup.id === group)
      ?.options.filter((option) => ids.includes(option.id))
      .map((option) => option.name) ?? [];
  const confirm = () =>
    onAdd({
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      variantId,
      variantName: product.variants.find((variant) => variant.id === variantId)?.name ?? "",
      quantity,
      flavors: names("flavors", flavors),
      options: [...names("crust", [crust]), ...names("extras", extras)],
      removedIngredients: removed,
      notes,
      unitPrice,
      totalPrice: unitPrice * quantity,
    });

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-end bg-dark/75 p-0 sm:place-items-center sm:p-5"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-title"
        className="w-full max-w-2xl overflow-hidden rounded-t-[var(--radius-xl)] border border-border bg-surface shadow-[var(--shadow-lg)] sm:rounded-[var(--radius-xl)]"
      >
        <header className="flex items-start justify-between gap-4 bg-dark px-5 py-5 text-brand-text sm:px-7">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-primary">
              Personalize sua pizza
            </p>
            <h2 id="custom-title" className="mt-2 font-display text-3xl font-black uppercase leading-none">
              {product.name}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar personalização"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-brand-border bg-brand-surface text-2xl text-brand-text hover:border-primary hover:text-primary"
          >
            ×
          </button>
        </header>

        <div className="max-h-[calc(92svh-6.25rem)] overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-7">
          <OptionTitle title="Tamanho" required />
          <div className="grid grid-cols-1 gap-2 min-[375px]:grid-cols-2">
            {product.variants.map((variant) => (
              <Choice
                key={variant.id}
                active={variantId === variant.id}
                onClick={() => setVariantId(variant.id)}
              >
                {variant.name}
                <small>{formatPrice(variant.price)}</small>
              </Choice>
            ))}
          </div>

          <OptionTitle title="Sabores" hint="Escolha até 2" required />
          <div className="grid gap-2 sm:grid-cols-2">
            {product.optionGroups
              .find((group) => group.id === "flavors")
              ?.options.map((option) => (
                <Choice
                  key={option.id}
                  active={flavors.includes(option.id)}
                  onClick={() => toggleFlavor(option.id)}
                >
                  {option.name}
                  <small>{option.price ? `+ ${formatPrice(option.price)}` : "Incluso"}</small>
                </Choice>
              ))}
          </div>

          <OptionTitle title="Borda" />
          <div className="grid gap-2 sm:grid-cols-3">
            {product.optionGroups
              .find((group) => group.id === "crust")
              ?.options.map((option) => (
                <Choice
                  key={option.id}
                  active={crust === option.id}
                  onClick={() => setCrust(option.id)}
                >
                  {option.name}
                  <small>{option.price ? `+ ${formatPrice(option.price)}` : "Incluso"}</small>
                </Choice>
              ))}
          </div>

          <OptionTitle title="Adicionais" />
          <div className="grid gap-2 sm:grid-cols-2">
            {product.optionGroups
              .find((group) => group.id === "extras")
              ?.options.map((option) => (
                <Choice
                  key={option.id}
                  active={extras.includes(option.id)}
                  onClick={() => toggleExtra(option.id)}
                >
                  {option.name}
                  <small>+ {formatPrice(option.price)}</small>
                </Choice>
              ))}
          </div>

          <OptionTitle title="Remover ingredientes" />
          <div className="flex flex-wrap gap-2">
            {["Cebola", "Azeitona", "Tomate"].map((ingredient) => {
              const active = removed.includes(ingredient);
              return (
                <button
                  type="button"
                  key={ingredient}
                  aria-pressed={active}
                  onClick={() =>
                    setRemoved((current) =>
                      current.includes(ingredient)
                        ? current.filter((item) => item !== ingredient)
                        : [...current, ingredient],
                    )
                  }
                  className={`min-h-11 rounded-full border px-4 text-sm font-bold ${
                    active
                      ? "border-danger bg-danger-soft text-foreground"
                      : "border-border-strong bg-surface hover:border-danger"
                  }`}
                >
                  {active && (
                    <span aria-hidden="true" className="mr-2 text-danger">
                      ✓
                    </span>
                  )}
                  {ingredient}
                </button>
              );
            })}
          </div>

          <label className="mt-6 block font-bold" htmlFor="pizza-notes">
            Observação
          </label>
          <textarea
            id="pizza-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={180}
            className="field-control mt-2 min-h-24 resize-y"
            placeholder="Ex.: cortar em 8 pedaços"
          />

          <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-center sm:justify-start">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                className="grid h-11 w-11 place-items-center rounded-full border border-border-strong bg-surface font-bold hover:border-primary hover:bg-warning-soft"
              >
                −
              </button>
              <span className="w-12 text-center font-bold" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                onClick={() => setQuantity((current) => current + 1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-border-strong bg-surface font-bold hover:border-primary hover:bg-warning-soft"
              >
                +
              </button>
            </div>
            <button
              type="button"
              disabled={!flavors.length}
              onClick={confirm}
              className="btn btn-primary w-full disabled:cursor-not-allowed sm:!w-auto"
            >
              Adicionar • {formatPrice(unitPrice * quantity)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function OptionTitle({
  title,
  hint,
  required,
}: {
  title: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <div className="mb-2 mt-6 flex items-baseline justify-between gap-3">
      <h3 className="font-bold">
        {title}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {" "}*
          </span>
        )}
      </h3>
      {hint && <span className="text-sm text-muted">{hint}</span>}
    </div>
  );
}

function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`relative flex min-h-14 items-center justify-between gap-2 rounded-[var(--radius-md)] border p-3 pr-10 text-left font-semibold transition-colors ${
        active
          ? "border-primary bg-warning-soft"
          : "border-border-strong bg-surface hover:border-primary"
      }`}
    >
      {children}
      {active && (
        <span
          aria-hidden="true"
          className="absolute right-3 grid h-5 w-5 place-items-center rounded-full bg-primary text-xs font-black text-primary-foreground"
        >
          ✓
        </span>
      )}
    </button>
  );
}
