"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { fulfillmentConfig as defaultFulfillmentConfig, isPublishedMenuProduct, menuCategories as defaultCategories, menuProducts as defaultProducts } from "../data/menu";
import { calculateOrder, formatPrice } from "../lib/calculate-order";
import { createOrderWhatsAppUrl } from "../lib/whatsapp-order";
import { validateStep } from "../lib/order-validation";
import type { CartItem, DeliveryAddress, FulfillmentConfig, MenuCategory, MenuProduct, OrderDraft, OrderStepId } from "../types/order";
import { OrderSummary } from "./order-summary";
import { ProductCustomizationModal, type CartItemInput } from "./product-customization-modal";

type OrderFlowProps = {
  categories?: readonly MenuCategory[];
  products?: readonly MenuProduct[];
  fulfillment?: FulfillmentConfig;
};

const emptyAddress = (): DeliveryAddress => ({
  cep: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  reference: "",
});

function initialFulfillment(config: FulfillmentConfig) {
  if (config.pickupEnabled && !config.deliveryEnabled) return "PICKUP" as const;
  if (config.deliveryEnabled && !config.pickupEnabled) return "DELIVERY" as const;
  return null;
}

function initialOrder(config: FulfillmentConfig): OrderDraft {
  return {
    activeStep: "menu",
    cartItems: [],
    customer: { name: "", phone: "" },
    fulfillmentType: initialFulfillment(config),
    deliveryAddress: emptyAddress(),
  };
}

export function OrderFlow({ categories = defaultCategories, products = defaultProducts, fulfillment = defaultFulfillmentConfig }: OrderFlowProps) {
  const availableProducts = useMemo(
    () => products.filter(isPublishedMenuProduct),
    [products],
  );
  const visibleCategories = useMemo(
    () => categories.filter((category) => availableProducts.some((product) => product.categoryId === category.id)),
    [availableProducts, categories],
  );
  const [order, setOrder] = useState<OrderDraft>(() => initialOrder(fulfillment));
  const [categoryId, setCategoryId] = useState(visibleCategories[0]?.id ?? "");
  const [customizing, setCustomizing] = useState<MenuProduct | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const errorRef = useRef<HTMLDivElement>(null);

  const totals = useMemo(
    () => calculateOrder(order.cartItems, order.fulfillmentType, fulfillment),
    [fulfillment, order.cartItems, order.fulfillmentType],
  );

  const completed = useMemo(
    () => ({
      menu: validateStep("menu", order, fulfillment).length === 0,
      customer: validateStep("customer", order, fulfillment).length === 0,
      fulfillment: validateStep("fulfillment", order, fulfillment).length === 0,
    }),
    [fulfillment, order],
  );

  const canSend = completed.menu && completed.customer && completed.fulfillment;
  const whatsappUrl = canSend ? createOrderWhatsAppUrl(site.whatsappUrl, order, totals) : null;

  function updateOrder(updater: (current: OrderDraft) => OrderDraft) {
    setOrder(updater);
    setErrors([]);
  }

  function showErrors(nextErrors: string[]) {
    setErrors(nextErrors);
    window.setTimeout(() => errorRef.current?.focus(), 0);
  }

  function next(step: OrderStepId, nextStep: OrderStepId) {
    const nextErrors = validateStep(step, order, fulfillment);
    if (nextErrors.length) {
      showErrors(nextErrors);
      return;
    }
    updateOrder((current) => ({ ...current, activeStep: nextStep }));
  }

  function go(step: OrderStepId) {
    updateOrder((current) => ({ ...current, activeStep: step }));
  }

  function addItem(input: CartItemInput) {
    const item: CartItem = {
      ...input,
      id: crypto.randomUUID(),
      totalPrice: input.unitPrice * input.quantity,
    };
    updateOrder((current) => ({ ...current, cartItems: [...current.cartItems, item] }));
    setCustomizing(null);
  }

  function changeQuantity(id: string, delta: number) {
    updateOrder((current) => ({
      ...current,
      cartItems: current.cartItems
        .map((item) => item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta), totalPrice: item.unitPrice * Math.max(0, item.quantity + delta) } : item)
        .filter((item) => item.quantity > 0),
    }));
  }

  function removeItem(id: string) {
    updateOrder((current) => ({ ...current, cartItems: current.cartItems.filter((item) => item.id !== id) }));
  }

  function clearOrder() {
    setOrder(initialOrder(fulfillment));
    setErrors([]);
  }

  if (availableProducts.length === 0) {
    return (
      <div className="container-site py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">Pedido online</p>
          <h1 className="display-title mt-3 text-[clamp(3rem,9vw,5.5rem)]">Cardápio em atualização</h1>
          <div className="card mt-8 bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-black uppercase">Produtos e preços serão publicados após confirmação</h2>
            <p className="mt-4 max-w-2xl leading-7 text-muted">
              O montador ficará disponível junto com o cardápio publicado. Enquanto isso, fale diretamente com a equipe para consultar as opções atuais.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button external href={site.whatsappUrl}>Falar pelo WhatsApp</Button>
              <Button href="/cardapio" variant="outline">Ver categorias</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const customerNameError = errors.length > 0 && order.activeStep === "customer" && order.customer.name.trim().length < 2 ? "Informe seu nome." : undefined;
  const customerPhoneError = errors.length > 0 && order.activeStep === "customer" && !/^\d{10,11}$/.test(order.customer.phone.replace(/\D/g, "")) ? "Informe um telefone com DDD válido." : undefined;
  const fulfillmentUnavailable = !fulfillment.pickupEnabled && !fulfillment.deliveryEnabled;
  const filteredProducts = availableProducts.filter((product) => product.categoryId === categoryId);

  const summaryProps = {
    items: order.cartItems,
    fulfillment: order.fulfillmentType,
    totals,
    whatsappUrl,
    onQuantity: changeQuantity,
    onRemove: removeItem,
    onClear: clearOrder,
  };

  return (
    <div className="container-site pb-20 pt-10">
      <div className="mb-8 max-w-3xl">
        <p className="eyebrow">Monte sua solicitação</p>
        <h1 className="display-title mt-3 text-[clamp(3rem,9vw,5.5rem)]">Seu pedido</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted">Escolha os itens, revise as informações e continue pelo WhatsApp. A equipe da Chefia confirmará disponibilidade e valor final.</p>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="grid gap-4">
          <Step active={order.activeStep === "menu"} done={completed.menu} id="menu" number={1} onOpen={() => go("menu")} title="Escolha os produtos">
            <div className="flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Categorias do cardápio">
              {visibleCategories.map((category) => (
                <button aria-pressed={categoryId === category.id} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-bold ${categoryId === category.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`} key={category.id} onClick={() => setCategoryId(category.id)} type="button">{category.name}</button>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {filteredProducts.map((product) => {
                const minimumPrice = Math.min(...product.variants.map((variant) => variant.price));
                return (
                  <article className="card overflow-hidden bg-surface" key={product.id}>
                    {product.imageUrl ? (
                      <div className="relative aspect-[2/1] overflow-hidden bg-surface-muted"><Image alt={product.name} className="object-cover" fill sizes="(max-width: 640px) 100vw, 50vw" src={product.imageUrl} /></div>
                    ) : null}
                    <div className="p-5">
                      <h3 className="font-display text-2xl font-black uppercase">{product.name}</h3>
                      <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{product.description}</p>
                      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <strong>A partir de {formatPrice(minimumPrice)}</strong>
                        <button className="btn btn-primary sm:w-auto" onClick={() => setCustomizing(product)} type="button">Escolher</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <Continue disabled={!order.cartItems.length} onClick={() => next("menu", "customer")}>Continuar com {totals.itemCount} {totals.itemCount === 1 ? "item" : "itens"}</Continue>
          </Step>

          <Step active={order.activeStep === "customer"} done={completed.customer && completed.menu} id="customer" locked={!completed.menu} number={2} onOpen={() => completed.menu && go("customer")} summary={order.customer.name || undefined} title="Seus dados">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field autoComplete="name" error={customerNameError} id="customer-name" label="Nome" onChange={(value) => updateOrder((current) => ({ ...current, customer: { ...current.customer, name: value } }))} required value={order.customer.name} />
              <Field autoComplete="tel" error={customerPhoneError} id="customer-phone" inputMode="tel" label="Telefone com DDD" onChange={(value) => updateOrder((current) => ({ ...current, customer: { ...current.customer, phone: phoneMask(value) } }))} required value={order.customer.phone} />
            </div>
            <p className="mt-3 text-xs leading-5 text-muted">Esses dados são usados apenas para compor a mensagem que você abrirá no WhatsApp.</p>
            <Continue onClick={() => next("customer", "fulfillment")}>Continuar</Continue>
          </Step>

          <Step active={order.activeStep === "fulfillment"} done={completed.fulfillment && completed.customer} id="fulfillment" locked={!completed.customer} number={3} onOpen={() => completed.customer && go("fulfillment")} summary={order.fulfillmentType === "DELIVERY" ? "Delivery" : order.fulfillmentType === "PICKUP" ? "Retirada" : undefined} title="Como deseja receber">
            {fulfillmentUnavailable ? (
              <div className="rounded-xl border border-warning bg-warning-soft p-4 text-sm leading-6" role="status">As modalidades de retirada e delivery ainda dependem de confirmação da Chefia. Fale com a equipe pelo WhatsApp.</div>
            ) : (
              <fieldset>
                <legend className="sr-only">Modalidade de atendimento</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {fulfillment.pickupEnabled ? <FulfillmentOption active={order.fulfillmentType === "PICKUP"} description={site.address ?? "Endereço informado pela equipe"} label="Retirada" onClick={() => updateOrder((current) => ({ ...current, fulfillmentType: "PICKUP" }))} /> : null}
                  {fulfillment.deliveryEnabled ? <FulfillmentOption active={order.fulfillmentType === "DELIVERY"} description={fulfillment.deliveryFee === undefined ? "Taxa e disponibilidade a confirmar" : `Taxa de ${formatPrice(fulfillment.deliveryFee)}`} label="Delivery" onClick={() => updateOrder((current) => ({ ...current, fulfillmentType: "DELIVERY" }))} /> : null}
                </div>
              </fieldset>
            )}

            {order.fulfillmentType === "DELIVERY" && fulfillment.deliveryEnabled ? (
              <AddressFields address={order.deliveryAddress} invalid={errors.length > 0 && order.activeStep === "fulfillment"} update={(key, value) => updateOrder((current) => ({ ...current, deliveryAddress: { ...current.deliveryAddress, [key]: value } }))} />
            ) : null}
            {!fulfillmentUnavailable ? <Continue onClick={() => next("fulfillment", "confirmation")}>Revisar pedido</Continue> : null}
          </Step>

          <Step active={order.activeStep === "confirmation"} id="confirmation" locked={!canSend} number={4} onOpen={() => canSend && go("confirmation")} title="Revise e envie">
            <p className="mb-5 leading-7 text-muted">Ao continuar, o WhatsApp será aberto com o resumo. Nada é enviado ou confirmado automaticamente.</p>
            <div className="lg:hidden"><OrderSummary {...summaryProps} /></div>
          </Step>

          {errors.length > 0 ? (
            <div className="rounded-xl border border-danger bg-danger-soft p-4 text-sm leading-6" ref={errorRef} role="alert" tabIndex={-1}>{errors.join(" ")}</div>
          ) : null}
        </div>

        <aside aria-label="Resumo do pedido" className="sticky top-24 hidden max-h-[calc(100svh-7rem)] overflow-auto lg:block"><OrderSummary {...summaryProps} /></aside>
      </div>

      {customizing ? <ProductCustomizationModal onAdd={addItem} onClose={() => setCustomizing(null)} product={customizing} /> : null}
    </div>
  );
}

function Step({ active, children, done = false, id, locked = false, number, onOpen, summary, title }: { active: boolean; children: React.ReactNode; done?: boolean; id: OrderStepId; locked?: boolean; number: number; onOpen: () => void; summary?: string; title: string }) {
  const contentId = `order-step-${id}`;
  return (
    <section className={`card overflow-hidden bg-surface ${active ? "border-primary-strong" : ""}`}>
      <button aria-controls={contentId} aria-expanded={active} className="flex min-h-20 w-full items-center gap-4 p-5 text-left disabled:cursor-not-allowed disabled:opacity-50" disabled={locked} onClick={onOpen} type="button">
        <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-black ${done ? "bg-success text-white" : active ? "bg-primary text-primary-foreground" : "bg-surface-muted"}`}>{done ? "✓" : number}</span>
        <span className="min-w-0 flex-1"><strong className="block font-display text-xl font-black uppercase">{title}</strong>{summary ? <small className="mt-1 block truncate text-muted">{summary}</small> : null}</span>
        <span aria-hidden="true" className="text-xl">{active ? "−" : "+"}</span>
      </button>
      {active ? <div className="border-t border-border p-5 sm:p-6" id={contentId}>{children}</div> : null}
    </section>
  );
}

function Continue({ children = "Continuar", disabled = false, onClick }: { children?: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  return <button className="btn btn-primary mt-6 w-full sm:w-auto" disabled={disabled} onClick={onClick} type="button">{children}</button>;
}

function Field({ autoComplete, error, id, inputMode, label, maxLength, onChange, required = false, value }: { autoComplete?: string; error?: string; id: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]; label: string; maxLength?: number; onChange: (value: string) => void; required?: boolean; value: string }) {
  const errorId = `${id}-error`;
  return (
    <label className="grid gap-2 font-bold" htmlFor={id}>
      <span>{label}{required ? <span aria-hidden="true" className="text-danger"> *</span> : null}</span>
      <input aria-describedby={error ? errorId : undefined} aria-invalid={Boolean(error)} autoComplete={autoComplete} className="field-control font-normal" id={id} inputMode={inputMode} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} required={required} value={value} />
      {error ? <span className="text-xs text-danger-strong" id={errorId}>{error}</span> : null}
    </label>
  );
}

function FulfillmentOption({ active, description, label, onClick }: { active: boolean; description: string; label: string; onClick: () => void }) {
  return (
    <button aria-pressed={active} className={`min-h-24 rounded-xl border p-4 text-left ${active ? "border-primary-strong bg-warning-soft" : "border-border bg-surface"}`} onClick={onClick} type="button">
      <strong className="block text-lg">{label}</strong><span className="mt-1 block text-sm leading-5 text-muted">{description}</span>
    </button>
  );
}

function AddressFields({ address, invalid, update }: { address: DeliveryAddress; invalid: boolean; update: <K extends keyof DeliveryAddress>(key: K, value: DeliveryAddress[K]) => void }) {
  const requiredError = (value: string, message: string) => invalid && !value.trim() ? message : undefined;
  return (
    <fieldset className="mt-6">
      <legend className="font-display text-xl font-black uppercase">Endereço de entrega</legend>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field autoComplete="postal-code" error={invalid && !/^\d{8}$/.test(address.cep.replace(/\D/g, "")) ? "Informe um CEP válido." : undefined} id="delivery-cep" inputMode="numeric" label="CEP" maxLength={9} onChange={(value) => update("cep", cepMask(value))} required value={address.cep} />
        <Field autoComplete="address-line1" error={requiredError(address.street, "Informe a rua ou avenida.")} id="delivery-street" label="Rua ou avenida" onChange={(value) => update("street", value)} required value={address.street} />
        <Field autoComplete="address-line2" error={requiredError(address.number, "Informe o número.")} id="delivery-number" label="Número" onChange={(value) => update("number", value)} required value={address.number} />
        <Field autoComplete="address-line2" id="delivery-complement" label="Complemento" onChange={(value) => update("complement", value)} value={address.complement} />
        <Field error={requiredError(address.neighborhood, "Informe o bairro.")} id="delivery-neighborhood" label="Bairro" onChange={(value) => update("neighborhood", value)} required value={address.neighborhood} />
        <Field autoComplete="address-level2" error={requiredError(address.city, "Informe a cidade.")} id="delivery-city" label="Cidade" onChange={(value) => update("city", value)} required value={address.city} />
        <Field autoComplete="address-level1" error={invalid && !/^[A-Za-z]{2}$/.test(address.state.trim()) ? "Use a sigla com 2 letras." : undefined} id="delivery-state" label="Estado (UF)" maxLength={2} onChange={(value) => update("state", value.toUpperCase().replace(/[^A-Z]/g, ""))} required value={address.state} />
        <Field id="delivery-reference" label="Ponto de referência" onChange={(value) => update("reference", value)} value={address.reference} />
      </div>
    </fieldset>
  );
}

function phoneMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function cepMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}
