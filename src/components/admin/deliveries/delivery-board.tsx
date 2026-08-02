"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, EmptyState, StatusBadge, type StatusBadgeTone } from "@/components/admin/ui";
import { useAdminUnitFilter } from "@/components/admin/layout/use-admin-unit-filter";
import type { Delivery, DeliveryStatus, Employee, StoreUnit } from "@/features/admin/types";
import { DELIVERY_STATUS_LABELS, formatCurrency, formatDateTime, formatElapsed, getStatusLabel, PAYMENT_METHOD_LABELS } from "@/features/admin/utils/format";
import { DeliveryActionModal, type DeliveryAction } from "./delivery-action-modal";

interface DeliveryBoardProps {
  readonly deliveries: ReadonlyArray<Delivery>;
  readonly drivers: ReadonlyArray<Employee>;
  readonly units: ReadonlyArray<StoreUnit>;
  readonly referenceTime: string;
  readonly initialUnitId?: string;
}

const statuses: ReadonlyArray<DeliveryStatus> = ["WAITING_ASSIGNMENT", "ASSIGNED", "OUT_FOR_DELIVERY", "DELIVERED", "FAILED", "CANCELED"];

export function DeliveryBoard({ deliveries: initialDeliveries, drivers, units, referenceTime, initialUnitId }: DeliveryBoardProps) {
  const [deliveries, setDeliveries] = useState<ReadonlyArray<Delivery>>(initialDeliveries);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<DeliveryStatus | "ALL">("ALL");
  const { unitId, selectUnit: setUnitId } = useAdminUnitFilter({ initialUnitId, units });
  const [dialog, setDialog] = useState<{ deliveryId: string; action: DeliveryAction } | null>(null);
  const [feedback, setFeedback] = useState("");

  const visible = useMemo(() => {
    const normalized = normalize(query);
    return deliveries.filter((delivery) => {
      const matchesQuery = !normalized || normalize([delivery.orderNumber, delivery.customerName, delivery.customerPhone, delivery.address.street, delivery.address.neighborhood, delivery.driver?.name ?? ""].join(" ")).includes(normalized);
      return matchesQuery && (status === "ALL" || delivery.status === status) && (unitId === "ALL" || delivery.unitId === unitId);
    });
  }, [deliveries, query, status, unitId]);

  const selected = dialog ? deliveries.find((delivery) => delivery.id === dialog.deliveryId) : undefined;

  function applyDelivery(next: Delivery, message: string) {
    setDeliveries((current) => current.map((delivery) => delivery.id === next.id ? next : delivery));
    setDialog(null);
    setFeedback(message);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-[#dedbd3] bg-white p-4" aria-label="Filtros de entregas">
        <div className="grid gap-3 lg:grid-cols-[minmax(16rem,1fr)_15rem_15rem]">
          <label className="block text-sm font-semibold text-[#343434]">
            <span className="sr-only">Buscar entregas</span>
            <input className="min-h-11 w-full rounded-lg border border-[#cbc8c0] px-3 outline-none focus:border-[#d98500] focus:ring-2 focus:ring-[#f5a000]/25" type="search" placeholder="Buscar pedido, cliente, telefone ou bairro" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <label className="block text-sm font-semibold text-[#343434]">
            <span className="sr-only">Filtrar por status</span>
            <select className="min-h-11 w-full rounded-lg border border-[#cbc8c0] bg-white px-3 outline-none focus:border-[#d98500] focus:ring-2 focus:ring-[#f5a000]/25" value={status} onChange={(event) => setStatus(event.target.value as DeliveryStatus | "ALL")}>
              <option value="ALL">Todos os status</option>
              {statuses.map((item) => <option key={item} value={item}>{getStatusLabel(DELIVERY_STATUS_LABELS, item)}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-[#343434]">
            <span className="sr-only">Filtrar por unidade</span>
            <select className="min-h-11 w-full rounded-lg border border-[#cbc8c0] bg-white px-3 outline-none focus:border-[#d98500] focus:ring-2 focus:ring-[#f5a000]/25" value={unitId} onChange={(event) => setUnitId(event.target.value)}>
              <option value="ALL">Todas as unidades</option>
              {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-3 text-xs text-[#667085]" aria-live="polite">{visible.length} {visible.length === 1 ? "entrega encontrada" : "entregas encontradas"}</p>
      </section>

      {feedback && <div className="rounded-lg border border-[#a9d7bd] bg-[#edf8f1] px-4 py-3 text-sm text-[#1f6846]" role="status">{feedback} Nenhum dado foi salvo.</div>}

      {visible.length === 0 ? (
        <section className="rounded-xl border border-[#dedbd3] bg-white py-8"><EmptyState icon="delivery" title="Nenhuma entrega encontrada" description="Ajuste a busca ou os filtros para ver outros registros demonstrativos." /></section>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {statuses.map((columnStatus) => {
            const columnItems = visible.filter((delivery) => delivery.status === columnStatus);
            if (status !== "ALL" && status !== columnStatus) return null;
            return (
              <section key={columnStatus} className="overflow-hidden rounded-xl border border-[#dedbd3] bg-[#f7f6f2]" aria-labelledby={`delivery-column-${columnStatus}`}>
                <header className="flex items-center justify-between border-b border-[#dedbd3] bg-white px-4 py-3">
                  <h2 id={`delivery-column-${columnStatus}`} className="font-semibold text-[#242424]">{getStatusLabel(DELIVERY_STATUS_LABELS, columnStatus)}</h2>
                  <span className="grid min-h-7 min-w-7 place-items-center rounded-full bg-[#ece9e1] px-2 text-xs font-bold text-[#475467]">{columnItems.length}</span>
                </header>
                <div className="space-y-3 p-3">
                  {columnItems.length === 0 ? <p className="rounded-lg border border-dashed border-[#cbc8c0] bg-white/60 px-3 py-8 text-center text-sm text-[#667085]">Nenhuma entrega neste status.</p> : columnItems.map((delivery) => (
                    <DeliveryCard key={delivery.id} delivery={delivery} referenceTime={referenceTime} onAction={(action) => setDialog({ deliveryId: delivery.id, action })} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {selected && dialog && <DeliveryActionModal key={`${selected.id}-${dialog.action}`} action={dialog.action} delivery={selected} drivers={drivers.filter((driver) => driver.unitIds.includes(selected.unitId))} onApply={applyDelivery} onClose={() => setDialog(null)} />}
    </div>
  );
}

function DeliveryCard({ delivery, referenceTime, onAction }: { readonly delivery: Delivery; readonly referenceTime: string; readonly onAction: (action: DeliveryAction) => void }) {
  const delayed = isDelayed(delivery, referenceTime);
  return (
    <article className={`rounded-lg border bg-white p-4 ${delayed ? "border-[#e7a29d]" : "border-[#e5e2da]"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><Link className="font-bold text-[#8b5700] underline-offset-4 hover:underline" href={`/admin/entregas/${delivery.id}`}>{delivery.orderNumber}</Link><p className="mt-1 text-sm font-medium text-[#343434]">{delivery.customerName}</p></div>
        <StatusBadge tone={deliveryTone(delivery.status)}>{getStatusLabel(DELIVERY_STATUS_LABELS, delivery.status)}</StatusBadge>
      </div>
      {delayed && <p className="mt-3 rounded-md bg-[#fff1f0] px-3 py-2 text-xs font-semibold text-[#9f2017]">Atrasada · previsão {formatDateTime(delivery.expectedAt)}</p>}
      <dl className="mt-4 grid gap-2 text-sm">
        <Detail label="Bairro" value={delivery.address.neighborhood} />
        <Detail label="Valor" value={formatCurrency(delivery.orderTotal)} />
        <Detail label="Pagamento" value={getStatusLabel(PAYMENT_METHOD_LABELS, delivery.paymentMethod)} />
        <Detail label="Entregador" value={delivery.driver?.name ?? "Não atribuído"} />
        <Detail label="Previsão" value={formatDateTime(delivery.expectedAt)} />
        {(delivery.departedAt || delivery.assignedAt) && delivery.status !== "DELIVERED" && <Detail label="Tempo nesta etapa" value={formatElapsed(delivery.departedAt ?? delivery.assignedAt ?? delivery.expectedAt, referenceTime)} />}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#ebe8e1] pt-3">
        {!(["DELIVERED", "FAILED", "CANCELED"] as ReadonlyArray<DeliveryStatus>).includes(delivery.status) && <Button size="sm" onClick={() => onAction("ASSIGN")}>{delivery.driver ? "Trocar entregador" : "Atribuir"}</Button>}
        {delivery.status === "ASSIGNED" && <Button size="sm" variant="primary" onClick={() => onAction("DEPART")}>Marcar saída</Button>}
        {delivery.status === "OUT_FOR_DELIVERY" && <Button size="sm" variant="primary" onClick={() => onAction("DELIVER")}>Marcar entrega</Button>}
        {!(["DELIVERED", "FAILED", "CANCELED"] as ReadonlyArray<DeliveryStatus>).includes(delivery.status) && <Button size="sm" variant="danger" onClick={() => onAction("FAIL")}>Registrar falha</Button>}
        <a className="inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-semibold text-[#475467] hover:bg-[#f1efe9]" href={`tel:${delivery.customerPhone.replace(/\D/g, "")}`}>Ligar</a>
      </div>
    </article>
  );
}

function Detail({ label, value }: { readonly label: string; readonly value: string }) {
  return <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2"><dt className="text-[#667085]">{label}</dt><dd className="min-w-0 text-right font-medium text-[#343434]">{value}</dd></div>;
}

function isDelayed(delivery: Delivery, referenceTime: string) {
  return !(["DELIVERED", "FAILED", "CANCELED"] as ReadonlyArray<DeliveryStatus>).includes(delivery.status) && Date.parse(delivery.expectedAt) < Date.parse(referenceTime);
}

function deliveryTone(status: DeliveryStatus): StatusBadgeTone {
  if (status === "DELIVERED") return "success";
  if (status === "FAILED" || status === "CANCELED") return "danger";
  if (status === "WAITING_ASSIGNMENT" || status === "OUT_FOR_DELIVERY") return "warning";
  return status === "ASSIGNED" ? "info" : "neutral";
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}
