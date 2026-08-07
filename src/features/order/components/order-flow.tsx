"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { categories, mockMenu } from "../data/mock-menu";
import { calculateOrder, formatPrice } from "../lib/calculate-order";
import { loadSavedDetails, saveConfirmedOrder, saveSavedDetails } from "../lib/order-storage";
import { validateStep } from "../lib/order-validation";
import type {
  CartItem,
  DeliveryAddress,
  OrderDraft,
  OrderStepId,
  PaymentMethod,
} from "../types/order";
import { ProductCustomizationModal } from "./product-customization-modal";
import { OrderSummary } from "./order-summary";

const steps: { id: OrderStepId; label: string }[] = [
  { id: "fulfillment", label: "Recebimento" },
  { id: "menu", label: "Cardápio" },
  { id: "customer", label: "Seus dados" },
  { id: "delivery", label: "Entrega" },
  { id: "payment", label: "Pagamento" },
  { id: "confirmation", label: "Confirmar" },
];
const emptyAddress: DeliveryAddress = {
  cep: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  reference: "",
};
const initial: OrderDraft = {
  activeStep: "fulfillment",
  fulfillmentType: null,
  cartItems: [],
  customer: { name: "", phone: "", email: "" },
  deliveryAddress: emptyAddress,
  pickupDetails: { desiredTime: "" },
  payment: { method: "", needsChange: false, cashAmount: "" },
};
const focusableSelector =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function OrderFlow() {
  const router = useRouter();
  const [order, setOrder] = useState<OrderDraft>(initial);
  const [hydrated, setHydrated] = useState(false);
  const [category, setCategory] = useState("pizzas");
  const [customizing, setCustomizing] = useState<(typeof mockMenu)[number] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const drawerTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerPanelRef = useRef<HTMLDivElement>(null);

  const totals = useMemo(
    () => calculateOrder(order.cartItems, order.fulfillmentType),
    [order.cartItems, order.fulfillmentType],
  );
  const completed = useMemo(
    () => ({
      fulfillment: !validateStep("fulfillment", order).length,
      menu: !validateStep("menu", order).length,
      customer: !validateStep("customer", order).length,
      delivery: !validateStep("delivery", order).length,
      payment: !validateStep("payment", order, totals.total).length,
      confirmation: false,
    }),
    [order, totals.total],
  );
  const canConfirm =
    completed.fulfillment &&
    completed.menu &&
    completed.customer &&
    completed.delivery &&
    completed.payment;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedDetails = loadSavedDetails();
      if (savedDetails) {
        setOrder((current) => ({
          ...current,
          customer: savedDetails.customer,
          deliveryAddress: savedDetails.deliveryAddress,
        }));
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) saveSavedDetails(order.customer, order.deliveryAddress);
  }, [order.customer, order.deliveryAddress, hydrated]);

  useEffect(() => {
    if (!drawer) return;
    const overflow = document.body.style.overflow;
    const returnFocus = drawerTriggerRef.current;
    document.body.style.overflow = "hidden";

    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawer(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        drawerPanelRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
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
      returnFocus?.focus();
    };
  }, [drawer]);

  const go = (step: OrderStepId) => {
    setOrder((current) => ({ ...current, activeStep: step }));
    setErrors([]);
    requestAnimationFrame(() =>
      document.getElementById(`step-${step}`)?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      }),
    );
  };
  const next = (current: OrderStepId, target: OrderStepId) => {
    const found = validateStep(current, order, totals.total);
    if (found.length) return setErrors(found);
    go(target);
  };
  const addItem = (item: CartItem) => {
    setOrder((current) => ({ ...current, cartItems: [...current.cartItems, item] }));
    setCustomizing(null);
    setNotice(`${item.productName} adicionado.`);
    setTimeout(() => setNotice(""), 2200);
  };
  const quickAdd = (product: (typeof mockMenu)[number]) => {
    const variant = product.variants[0];
    addItem({
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      variantId: variant.id,
      variantName: variant.name,
      quantity: 1,
      flavors: [],
      options: [],
      removedIngredients: [],
      notes: "",
      unitPrice: variant.price,
      totalPrice: variant.price,
    });
  };
  const quantity = (id: string, delta: number) =>
    setOrder((current) => ({
      ...current,
      cartItems: current.cartItems.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + delta),
              totalPrice: item.unitPrice * Math.max(1, item.quantity + delta),
            }
          : item,
      ),
    }));
  const remove = (id: string) =>
    setOrder((current) => ({
      ...current,
      cartItems: current.cartItems.filter((item) => item.id !== id),
    }));
  const clear = () => {
    if (confirm("Deseja limpar todo o pedido?")) {
      setOrder((current) => ({
        ...initial,
        customer: current.customer,
        deliveryAddress: current.deliveryAddress,
      }));
    }
  };
  const confirmOrder = async () => {
    if (!canConfirm) {
      const invalid = steps.find((step) => step.id !== "confirmation" && !completed[step.id]);
      if (invalid) {
        setErrors(["Revise esta etapa antes de confirmar."]);
        go(invalid.id);
      }
      return;
    }
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    const orderNumber = `CHF-${Date.now().toString().slice(-6)}`;
    saveConfirmedOrder({
      ...order,
      ...totals,
      orderNumber,
      createdAt: new Date().toISOString(),
    });
    router.push("/pedido/confirmado");
  };
  const summaryProps = {
    fulfillment: order.fulfillmentType,
    items: order.cartItems,
    customer: order.customer,
    payment: order.payment,
    totals,
    canConfirm,
    loading,
    onConfirm: confirmOrder,
    onQuantity: quantity,
    onRemove: remove,
    onClear: clear,
  };

  return (
    <div className="container-site pb-28 pt-10 md:pb-20">
      <div className="mb-8 max-w-3xl">
        <p className="eyebrow">Pedido online</p>
        <h1 className="section-title mt-2">Monte seu pedido</h1>
        <p className="mt-3 text-muted">
          Escolha com calma. Somente nome, telefone, e-mail e endereço de entrega ficam salvos
          neste dispositivo.
        </p>
      </div>

      <OrderProgress active={order.activeStep} completed={completed} />

      <div className="mt-8 grid min-w-0 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-4">
          <Step
            id="fulfillment"
            number={1}
            title="Como você quer receber?"
            active={order.activeStep === "fulfillment"}
            locked={false}
            done={completed.fulfillment}
            summary={order.fulfillmentType === "DELIVERY" ? "Delivery" : "Retirada"}
            onOpen={() => go("fulfillment")}
          >
            <p className="mb-5 text-muted">
              Escolha entre entrega no seu endereço ou retirada na pizzaria.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["DELIVERY", "Delivery", "Receba seu pedido no endereço informado."],
                  ["PICKUP", "Retirada", "Retire seu pedido diretamente na Chefia."],
                ] as const
              ).map((option) => {
                const active = order.fulfillmentType === option[0];
                return (
                  <button
                    type="button"
                    key={option[0]}
                    aria-pressed={active}
                    onClick={() => {
                      setOrder((current) => ({ ...current, fulfillmentType: option[0] }));
                      setTimeout(() => go("menu"), 100);
                    }}
                    className={`relative min-h-32 rounded-[var(--radius-lg)] border p-5 text-left transition-colors ${
                      active
                        ? "border-primary bg-warning-soft"
                        : "border-border-strong bg-surface hover:border-primary"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex rounded-md bg-brand-black px-2 py-1 text-[.65rem] font-black tracking-[.14em] text-primary"
                    >
                      {option[0] === "DELIVERY" ? "ENTREGA" : "RETIRADA"}
                    </span>
                    <b className="mt-3 block font-display text-xl font-black uppercase">{option[1]}</b>
                    <span className="mt-1 block text-sm leading-5 text-muted">{option[2]}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute right-4 top-4 grid h-7 w-7 place-items-center rounded-full bg-primary text-sm font-black text-primary-foreground"
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </Step>

          <Step
            id="menu"
            number={2}
            title="Monte seu pedido"
            active={order.activeStep === "menu"}
            locked={!completed.fulfillment}
            done={completed.menu}
            summary={`${totals.itemCount} itens • ${formatPrice(totals.subtotal)}`}
            onOpen={() => completed.fulfillment && go("menu")}
          >
            <p className="text-muted">Escolha suas pizzas, esfihas, bebidas e acompanhamentos.</p>
            <div
              className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
              aria-label="Categorias do cardápio"
            >
              {categories.map((item) => {
                const active = category === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    aria-pressed={active}
                    onClick={() => setCategory(item.id)}
                    className={`min-h-11 min-w-0 rounded-full border px-3 text-sm font-bold transition-colors sm:shrink-0 sm:px-5 sm:text-base ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border-strong bg-surface hover:border-primary hover:bg-warning-soft"
                    }`}
                  >
                    {active && (
                      <span aria-hidden="true" className="mr-2">
                        ✓
                      </span>
                    )}
                    {item.name}
                  </button>
                );
              })}
            </div>
            <div className="mt-5 grid min-w-0 gap-4 md:grid-cols-2">
              {mockMenu
                .filter((product) => product.categoryId === category)
                .map((product) => (
                  <article key={product.id} className="card card-interactive min-w-0 overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="placeholder-media grid aspect-[2/1] place-items-center px-4 text-center text-xs font-black tracking-[.16em] text-primary"
                    >
                      {categories.find((item) => item.id === product.categoryId)?.name.toUpperCase()}
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-xl font-black uppercase">{product.name}</h3>
                      <p className="mt-2 min-h-10 text-sm leading-5 text-muted">
                        {product.description}
                      </p>
                      <div className="mt-4 flex min-w-0 flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
                        <b>A partir de {formatPrice(product.variants[0].price)}</b>
                        <button
                          type="button"
                          onClick={() =>
                            product.productType === "PIZZA"
                              ? setCustomizing(product)
                              : quickAdd(product)
                          }
                          className="btn btn-primary w-full md:shrink-0 md:!min-h-11 md:!w-auto md:!px-4"
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
            <button
              type="button"
              onClick={() => next("menu", "customer")}
              disabled={!order.cartItems.length}
              className="btn btn-primary mt-6 w-full"
            >
              Continuar com {totals.itemCount} {totals.itemCount === 1 ? "item" : "itens"}
            </button>
          </Step>

          <Step
            id="customer"
            number={3}
            title="Quem vai receber?"
            active={order.activeStep === "customer"}
            locked={!completed.menu}
            done={completed.customer}
            summary={order.customer.name || "Seus dados"}
            onOpen={() => completed.menu && go("customer")}
          >
            <div className="grid gap-4">
              <Field
                label="Nome completo"
                value={order.customer.name}
                onChange={(value) =>
                  setOrder((current) => ({
                    ...current,
                    customer: { ...current.customer, name: value },
                  }))
                }
              />
              <Field
                label="Telefone com DDD"
                value={order.customer.phone}
                inputMode="tel"
                onChange={(value) =>
                  setOrder((current) => ({
                    ...current,
                    customer: { ...current.customer, phone: phoneMask(value) },
                  }))
                }
              />
              <Field
                label="E-mail (opcional)"
                value={order.customer.email}
                type="email"
                onChange={(value) =>
                  setOrder((current) => ({
                    ...current,
                    customer: { ...current.customer, email: value },
                  }))
                }
              />
            </div>
            <Continue onClick={() => next("customer", "delivery")} />
          </Step>

          <Step
            id="delivery"
            number={4}
            title={
              order.fulfillmentType === "DELIVERY"
                ? "Onde devemos entregar?"
                : "Retirada na Chefia"
            }
            active={order.activeStep === "delivery"}
            locked={!completed.customer}
            done={completed.delivery}
            summary={
              order.fulfillmentType === "DELIVERY"
                ? order.deliveryAddress.street || "Endereço"
                : "Chefia Pizzaria • A definir"
            }
            onOpen={() => completed.customer && go("delivery")}
          >
            {order.fulfillmentType === "DELIVERY" ? (
              <AddressFields
                address={order.deliveryAddress}
                update={(key, value) =>
                  setOrder((current) => ({
                    ...current,
                    deliveryAddress: { ...current.deliveryAddress, [key]: value },
                  }))
                }
              />
            ) : (
              <div className="rounded-[var(--radius-md)] border border-border bg-surface-muted p-5">
                <b className="font-display text-xl font-black uppercase">Chefia Pizzaria</b>
                <p className="mt-2 text-muted">Endereço: A definir</p>
                <p className="mt-2 text-sm text-muted">
                  Previsão provisória de preparo: 30–45 minutos.
                </p>
                <Field
                  label="Horário desejado (opcional)"
                  value={order.pickupDetails.desiredTime}
                  type="time"
                  onChange={(value) =>
                    setOrder((current) => ({
                      ...current,
                      pickupDetails: { desiredTime: value },
                    }))
                  }
                />
              </div>
            )}
            <Continue onClick={() => next("delivery", "payment")} />
          </Step>

          <Step
            id="payment"
            number={5}
            title="Como você vai pagar?"
            active={order.activeStep === "payment"}
            locked={!completed.delivery}
            done={completed.payment}
            summary={paymentLabel(order.payment.method)}
            onOpen={() => completed.delivery && go("payment")}
          >
            <div className="grid gap-3">
              {(
                [
                  ["PIX", "PIX"],
                  ["CASH", "Dinheiro na entrega"],
                  ["CARD_ON_DELIVERY", "Cartão na entrega"],
                ] as const
              ).map((option) => {
                const active = order.payment.method === option[0];
                return (
                  <button
                    type="button"
                    key={option[0]}
                    aria-pressed={active}
                    onClick={() =>
                      setOrder((current) => ({
                        ...current,
                        payment: { ...current.payment, method: option[0] },
                      }))
                    }
                    className={`flex min-h-14 items-center justify-between rounded-[var(--radius-md)] border p-4 text-left font-bold transition-colors ${
                      active
                        ? "border-primary bg-warning-soft"
                        : "border-border-strong bg-surface hover:border-primary"
                    }`}
                  >
                    {option[1]}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="grid h-6 w-6 place-items-center rounded-full bg-primary text-xs font-black text-primary-foreground"
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {order.payment.method === "PIX" && (
              <Info>Os dados do PIX serão informados após a confirmação do pedido.</Info>
            )}
            {order.payment.method === "CARD_ON_DELIVERY" && (
              <Info>Pagamento realizado na maquininha no momento da entrega ou retirada.</Info>
            )}
            {order.payment.method === "CASH" && (
              <div className="mt-4 rounded-[var(--radius-md)] border border-border bg-surface-muted p-4">
                <label className="flex min-h-11 items-center gap-3 font-semibold">
                  <input
                    type="checkbox"
                    checked={order.payment.needsChange}
                    onChange={(event) =>
                      setOrder((current) => ({
                        ...current,
                        payment: { ...current.payment, needsChange: event.target.checked },
                      }))
                    }
                    className="h-5 w-5 accent-primary"
                  />
                  Precisa de troco?
                </label>
                {order.payment.needsChange && (
                  <Field
                    label="Valor entregue"
                    value={order.payment.cashAmount}
                    inputMode="decimal"
                    onChange={(value) =>
                      setOrder((current) => ({
                        ...current,
                        payment: { ...current.payment, cashAmount: value },
                      }))
                    }
                  />
                )}
              </div>
            )}
            <Continue onClick={() => next("payment", "confirmation")} />
          </Step>

          <Step
            id="confirmation"
            number={6}
            title="Confirmar pedido"
            active={order.activeStep === "confirmation"}
            locked={!canConfirm}
            done={false}
            summary="Revise e confirme"
            onOpen={() => canConfirm && go("confirmation")}
          >
            <p className="mb-5 text-muted">
              Confira todos os dados antes de concluir. Nenhum pagamento ou pedido real será
              processado agora.
            </p>
            <div className="lg:hidden">
              <OrderSummary {...summaryProps} />
            </div>
          </Step>

          {errors.length > 0 && (
            <div
              role="alert"
              className="flex gap-3 rounded-[var(--radius-md)] border border-danger bg-danger-soft p-4 text-sm text-foreground"
            >
              <span aria-hidden="true" className="font-black text-danger">
                !
              </span>
              <span>{errors.join(" ")}</span>
            </div>
          )}
        </div>

        <aside
          className="sticky top-24 hidden max-h-[calc(100svh-7rem)] overflow-auto lg:block"
          aria-label="Resumo do pedido"
        >
          <OrderSummary {...summaryProps} />
        </aside>
      </div>

      {notice && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-success px-5 py-3 text-center text-sm font-bold text-dark shadow-[var(--shadow-md)]"
        >
          <span aria-hidden="true">✓ </span>
          {notice}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-border bg-dark py-3 pb-[max(.75rem,env(safe-area-inset-bottom))] text-brand-text lg:hidden">
        <div className="container-site flex min-w-0 items-center justify-between gap-3">
          <div className="min-w-0">
            <b className="block truncate">{totals.itemCount} itens</b>
            <p className="whitespace-nowrap text-sm font-bold text-primary">{formatPrice(totals.total)}</p>
          </div>
          <button
            ref={drawerTriggerRef}
            type="button"
            onClick={() => setDrawer(true)}
            className="btn btn-primary !w-auto shrink-0 whitespace-nowrap !px-4"
          >
            Ver pedido
          </button>
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[80] flex items-end bg-dark/75">
          <div
            ref={drawerPanelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Resumo do pedido"
            className="max-h-[88svh] w-full overflow-y-auto rounded-t-[var(--radius-xl)] border border-border bg-surface-muted p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-lg)] sm:p-5"
          >
            <div className="mb-3 flex justify-end">
              <button
                autoFocus
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Fechar resumo"
                className="grid h-11 w-11 place-items-center rounded-full border border-border-strong bg-surface text-2xl hover:border-primary"
              >
                ×
              </button>
            </div>
            <OrderSummary {...summaryProps} />
          </div>
        </div>
      )}

      {customizing && (
        <ProductCustomizationModal
          product={customizing}
          onClose={() => setCustomizing(null)}
          onAdd={addItem}
        />
      )}
    </div>
  );
}

function OrderProgress({
  active,
  completed,
}: {
  active: OrderStepId;
  completed: Record<OrderStepId, boolean>;
}) {
  return (
    <ol
      className="card flex overflow-hidden p-2 max-sm:justify-between"
      aria-label="Progresso do pedido"
    >
      {steps.map((step, index) => (
        <li
          key={step.id}
          aria-current={active === step.id ? "step" : undefined}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-md)] px-2 py-3 text-xs font-bold max-sm:h-11 max-sm:w-11 max-sm:flex-none max-sm:justify-center max-sm:p-0 sm:px-3 ${
            active === step.id ? "bg-primary text-primary-foreground" : ""
          }`}
        >
          <span className="sr-only">
            Etapa {index + 1}: {step.label}
            {completed[step.id] ? ", concluída" : active === step.id ? ", atual" : ""}
          </span>
          <span
            aria-hidden="true"
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
              completed[step.id]
                ? "bg-success text-dark"
                : active === step.id
                  ? "bg-dark text-brand-text"
                  : "bg-surface-muted text-muted"
            }`}
          >
            {completed[step.id] ? "✓" : index + 1}
          </span>
          <span aria-hidden="true" className="hidden truncate sm:block">
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Step({
  id,
  number,
  title,
  active,
  locked,
  done,
  summary,
  onOpen,
  children,
}: {
  id: OrderStepId;
  number: number;
  title: string;
  active: boolean;
  locked: boolean;
  done: boolean;
  summary: string;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  const triggerId = `step-${id}-trigger`;
  const panelId = `step-${id}-panel`;
  return (
    <section
      id={`step-${id}`}
      aria-labelledby={triggerId}
      className={`card min-w-0 scroll-mt-24 overflow-hidden ${active ? "border-primary" : "border-border"}`}
    >
      <h2>
        <button
          id={triggerId}
          type="button"
          disabled={locked}
          aria-expanded={active}
          aria-controls={active ? panelId : undefined}
          onClick={onOpen}
          className="flex min-h-20 w-full items-center gap-4 p-5 text-left disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span
            aria-hidden="true"
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-black ${
              done
                ? "bg-success text-dark"
                : active
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-muted text-muted"
            }`}
          >
            {done ? "✓" : number}
          </span>
          <span className="min-w-0">
            <span className="block font-display text-xl font-black uppercase leading-tight">{title}</span>
            {!active && (
              <small className="mt-1 block truncate text-muted">
                {locked ? "Conclua a etapa anterior" : summary}
              </small>
            )}
          </span>
          {!active && !locked && (
            <span className="ml-auto shrink-0 text-sm font-bold text-foreground">
              {done ? "Editar" : "Abrir"}
            </span>
          )}
        </button>
      </h2>
      {active && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          className="border-t border-border bg-surface p-4 sm:p-6"
        >
          {children}
        </div>
      )}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  const id = label.toLowerCase().replace(/\W/g, "-");
  return (
    <label className="mt-4 block font-semibold" htmlFor={id}>
      {label}
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field-control mt-2 font-normal"
      />
    </label>
  );
}

function AddressFields({
  address,
  update,
}: {
  address: DeliveryAddress;
  update: (key: keyof DeliveryAddress, value: string) => void;
}) {
  return (
    <div className="grid gap-x-4 sm:grid-cols-2">
      <Field label="CEP" value={address.cep} inputMode="numeric" onChange={(value) => update("cep", cepMask(value))} />
      <Field label="Rua" value={address.street} onChange={(value) => update("street", value)} />
      <Field label="Número" value={address.number} onChange={(value) => update("number", value)} />
      <Field label="Complemento" value={address.complement} onChange={(value) => update("complement", value)} />
      <Field label="Bairro" value={address.neighborhood} onChange={(value) => update("neighborhood", value)} />
      <Field label="Cidade" value={address.city} onChange={(value) => update("city", value)} />
      <Field
        label="Estado"
        value={address.state}
        onChange={(value) => update("state", value.slice(0, 2).toUpperCase())}
      />
      <Field label="Ponto de referência" value={address.reference} onChange={(value) => update("reference", value)} />
    </div>
  );
}

function Continue({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="btn btn-primary mt-6 w-full sm:w-auto">
      Continuar
    </button>
  );
}

function Info({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 rounded-[var(--radius-md)] border border-info bg-info-soft p-4 text-sm leading-6 text-foreground">
      {children}
    </p>
  );
}

function phoneMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits.length > 10
    ? digits.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3")
    : digits.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
}

function cepMask(value: string) {
  return value.replace(/\D/g, "").slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
}

function paymentLabel(value: PaymentMethod | "") {
  return value === "PIX"
    ? "PIX"
    : value === "CASH"
      ? "Dinheiro"
      : value === "CARD_ON_DELIVERY"
        ? "Cartão na entrega"
        : "Pagamento";
}
