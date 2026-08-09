"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { calculateUnitPrice, formatPrice } from "../lib/calculate-order";
import type { CartItem, MenuProduct } from "../types/order";

const focusableSelector =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type CartItemInput = Omit<CartItem, "id" | "totalPrice">;

type ProductCustomizationModalProps = {
  product: MenuProduct;
  onAdd: (item: CartItemInput) => void;
  onClose: () => void;
};

export function ProductCustomizationModal({ product, onAdd, onClose }: ProductCustomizationModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !dialogRef.current) return;
      const elements = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector));
      if (elements.length === 0) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus.current?.focus();
    };
  }, [onClose]);

  const validationErrors = useMemo(
    () => [
      ...(!variantId ? ["Escolha um tamanho ou opção."] : []),
      ...product.optionGroups.flatMap((group) => {
        const count = selected[group.id]?.length ?? 0;
        const minimum = group.minSelections ?? 0;
        const maximum = group.maxSelections ?? (group.selection === "single" ? 1 : Infinity);
        if (count < minimum) return [`Escolha pelo menos ${minimum} opção em ${group.name}.`];
        if (count > maximum) return [`Escolha no máximo ${maximum} opções em ${group.name}.`];
        return [];
      }),
    ],
    [product.optionGroups, selected, variantId],
  );

  const unitPrice = calculateUnitPrice(product, variantId, selected);

  function setSingle(groupId: string, optionId: string) {
    setSelected((current) => ({ ...current, [groupId]: optionId ? [optionId] : [] }));
  }

  function toggleMultiple(groupId: string, optionId: string, maximum?: number) {
    setSelected((current) => {
      const values = current[groupId] ?? [];
      const next = values.includes(optionId)
        ? values.filter((value) => value !== optionId)
        : maximum && values.length >= maximum
          ? values
          : [...values, optionId];
      return { ...current, [groupId]: next };
    });
  }

  function addItem() {
    setShowErrors(true);
    if (validationErrors.length > 0) {
      window.requestAnimationFrame(() => {
        errorRef.current?.focus();
        errorRef.current?.scrollIntoView({ block: "center" });
      });
      return;
    }

    const variant = product.variants.find((item) => item.id === variantId);
    if (!variant) return;

    onAdd({
      productId: product.id,
      productName: product.name,
      variantId,
      variantName: variant.name,
      quantity: 1,
      selections: product.optionGroups.map((group) => ({
        groupId: group.id,
        groupName: group.name,
        options: group.options.filter((option) => selected[group.id]?.includes(option.id)),
      })),
      removedIngredients,
      notes: notes.trim(),
      unitPrice,
    });
  }

  return (
    <div className="fixed inset-0 z-[90] grid place-items-end bg-black/70 p-0 sm:place-items-center sm:p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        aria-describedby="product-dialog-description"
        aria-labelledby="product-dialog-title"
        aria-modal="true"
        className="flex max-h-[94svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-background shadow-2xl sm:rounded-3xl"
        ref={dialogRef}
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
          <div>
            <p className="eyebrow">Personalize</p>
            <h2 className="mt-2 font-display text-3xl font-black uppercase" id="product-dialog-title">{product.name}</h2>
            <p className="mt-2 text-sm leading-6 text-muted" id="product-dialog-description">{product.description}</p>
          </div>
          <button aria-label="Fechar personalização" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-xl" onClick={onClose} ref={closeRef} type="button">×</button>
        </div>

        <div className="min-h-0 overflow-y-auto p-5 sm:p-6">
          {product.imageUrl ? (
            <div className="relative mb-6 aspect-[2/1] overflow-hidden rounded-2xl">
              <Image alt={product.name} className="object-cover" fill sizes="(max-width: 640px) 100vw, 640px" src={product.imageUrl} />
            </div>
          ) : null}

          <div className="grid gap-7">
            <fieldset>
              <legend className="font-bold">Tamanho ou opção</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {product.variants.map((variant) => (
                  <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 has-[:checked]:border-primary-strong has-[:checked]:bg-warning-soft" key={variant.id}>
                    <span className="font-semibold">{variant.name}</span>
                    <span className="flex items-center gap-2 text-sm"><span>{formatPrice(variant.price)}</span><input checked={variantId === variant.id} name="variant" onChange={() => setVariantId(variant.id)} type="radio" value={variant.id} /></span>
                  </label>
                ))}
              </div>
            </fieldset>

            {product.optionGroups.map((group) => {
              const groupSelection = selected[group.id] ?? [];
              const maximum = group.maxSelections ?? (group.selection === "single" ? 1 : undefined);
              return (
                <fieldset key={group.id}>
                  <legend className="font-bold">{group.name}</legend>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {group.minSelections ? `Escolha pelo menos ${group.minSelections}. ` : "Opcional. "}
                    {maximum ? `Máximo de ${maximum}.` : ""}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {group.selection === "single" && !group.minSelections ? (
                      <OptionLabel checked={groupSelection.length === 0} name={group.id} onChange={() => setSingle(group.id, "")} optionName="Nenhuma" price={0} type="radio" />
                    ) : null}
                    {group.options.map((option) => {
                      const checked = groupSelection.includes(option.id);
                      const disabled = group.selection === "multiple" && !checked && Boolean(maximum && groupSelection.length >= maximum);
                      return (
                        <OptionLabel
                          checked={checked}
                          disabled={disabled}
                          key={option.id}
                          name={group.id}
                          onChange={() => group.selection === "single" ? setSingle(group.id, option.id) : toggleMultiple(group.id, option.id, maximum)}
                          optionName={option.name}
                          price={option.price}
                          type={group.selection === "single" ? "radio" : "checkbox"}
                        />
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}

            {product.removableIngredients?.length ? (
              <fieldset>
                <legend className="font-bold">Retirar ingredientes</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {product.removableIngredients.map((ingredient) => (
                    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface p-3" key={ingredient}>
                      <input checked={removedIngredients.includes(ingredient)} onChange={() => setRemovedIngredients((current) => current.includes(ingredient) ? current.filter((item) => item !== ingredient) : [...current, ingredient])} type="checkbox" />
                      <span className="font-semibold">Sem {ingredient}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <label className="grid gap-2 font-bold" htmlFor="item-notes">
              Observações do item <span className="text-xs font-normal text-muted">(opcional)</span>
              <textarea className="field-control min-h-24 resize-y font-normal" id="item-notes" maxLength={240} onChange={(event) => setNotes(event.target.value)} placeholder="Informe apenas ajustes que a equipe precisa conferir" value={notes} />
            </label>

            {showErrors && validationErrors.length > 0 ? (
              <div
                className="rounded-xl border border-danger bg-danger-soft p-4 text-sm"
                ref={errorRef}
                role="alert"
                tabIndex={-1}
              >
                {validationErrors.join(" ")}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border bg-surface-muted p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="text-sm text-muted">Valor do item <strong className="block text-lg text-foreground">{formatPrice(unitPrice)}</strong></p>
          <button className="btn btn-primary" onClick={addItem} type="button">Adicionar ao pedido</button>
        </div>
      </div>
    </div>
  );
}

function OptionLabel({ checked, disabled, name, onChange, optionName, price, type }: { checked: boolean; disabled?: boolean; name: string; onChange: () => void; optionName: string; price: number; type: "radio" | "checkbox" }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 has-[:checked]:border-primary-strong has-[:checked]:bg-warning-soft has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
      <span className="font-semibold">{optionName}</span>
      <span className="flex items-center gap-2 text-sm"><span>{price > 0 ? `+ ${formatPrice(price)}` : ""}</span><input checked={checked} disabled={disabled} name={name} onChange={onChange} type={type} /></span>
    </label>
  );
}
