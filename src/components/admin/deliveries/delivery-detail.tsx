"use client";

import { useState } from "react";
import { AdminSection } from "@/components/admin/modules/admin-page";
import { Button, StatusBadge, type StatusBadgeTone } from "@/components/admin/ui";
import type { Delivery, DeliveryStatus, Employee } from "@/features/admin/types";
import { DELIVERY_STATUS_LABELS, formatCurrency, formatDateTime, formatElapsed, getStatusLabel, PAYMENT_METHOD_LABELS } from "@/features/admin/utils/format";
import { DeliveryActionModal, type DeliveryAction } from "./delivery-action-modal";

interface DeliveryDetailProps {
  readonly initialDelivery: Delivery;
  readonly drivers: ReadonlyArray<Employee>;
  readonly unitName: string;
  readonly referenceTime: string;
}

export function DeliveryDetail({ initialDelivery, drivers, unitName, referenceTime }: DeliveryDetailProps) {
  const [delivery, setDelivery] = useState(initialDelivery);
  const [action, setAction] = useState<DeliveryAction | null>(null);
  const [feedback, setFeedback] = useState("");
  const active = !(["DELIVERED", "FAILED", "CANCELED"] as ReadonlyArray<DeliveryStatus>).includes(delivery.status);

  function apply(next: Delivery, message: string) {
    setDelivery(next);
    setAction(null);
    setFeedback(message);
  }

  return (
    <div className="space-y-5">
      {feedback && <div className="rounded-lg border border-[#a9d7bd] bg-[#edf8f1] px-4 py-3 text-sm text-[#1f6846]" role="status">{feedback} A alteração será descartada ao recarregar.</div>}

      <section className="rounded-xl border border-[#dedbd3] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge tone={deliveryTone(delivery.status)}>{getStatusLabel(DELIVERY_STATUS_LABELS, delivery.status)}</StatusBadge>
            <span className="text-sm text-[#667085]">Previsão: {formatDateTime(delivery.expectedAt)}</span>
            {isDelayed(delivery, referenceTime) && <span className="text-sm font-semibold text-[#9f2017]">Atrasada em {formatElapsed(delivery.expectedAt, referenceTime)}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {active && <Button onClick={() => setAction("ASSIGN")}>{delivery.driver ? "Trocar entregador" : "Atribuir entregador"}</Button>}
            {delivery.status === "ASSIGNED" && <Button variant="primary" onClick={() => setAction("DEPART")}>Marcar saída</Button>}
            {delivery.status === "OUT_FOR_DELIVERY" && <Button variant="primary" onClick={() => setAction("DELIVER")}>Marcar entrega</Button>}
            {active && <Button variant="danger" onClick={() => setAction("FAIL")}>Registrar falha</Button>}
          </div>
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-5">
          <AdminSection title="Destino e contato" description="Dados minimizados para apoiar a operação demonstrativa.">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail label="Cliente" value={delivery.customerName} />
              <Detail label="Telefone" value={delivery.customerPhone} />
              <Detail label="Endereço" value={`${delivery.address.street}, ${delivery.address.number}${delivery.address.complement ? ` · ${delivery.address.complement}` : ""}`} />
              <Detail label="Bairro" value={delivery.address.neighborhood} />
              <Detail label="Cidade" value={`${delivery.address.city}/${delivery.address.state} · ${delivery.address.postalCode}`} />
              <Detail label="Referência" value={delivery.address.reference ?? "Não informada"} />
            </dl>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-[#ebe8e1] pt-4">
              <a className="inline-flex min-h-10 items-center rounded-lg bg-[#242424] px-4 text-sm font-semibold text-white hover:bg-black" href={`tel:${delivery.customerPhone.replace(/\D/g, "")}`}>Ligar para cliente</a>
              <Button disabled>Enviar mensagem · futuro</Button>
            </div>
          </AdminSection>

          <AdminSection title="Mapa e rota" description="Integração geográfica ainda não configurada.">
            <div className="grid min-h-56 place-items-center rounded-lg border border-dashed border-[#b9b5aa] bg-[#f7f6f2] p-6 text-center">
              <div><p className="font-semibold text-[#343434]">Mapa futuro</p><p className="mt-2 max-w-lg text-sm leading-6 text-[#667085]">Abertura de rota, coordenadas e cálculo de distância dependerão de um provedor de mapas e de endereço validado no servidor.</p><p className="mt-3 text-sm font-medium text-[#475467]">{delivery.address.street}, {delivery.address.number} · {delivery.address.neighborhood}</p></div>
            </div>
          </AdminSection>

          <AdminSection title="Histórico da entrega" description="Eventos demonstrativos, em ordem decrescente.">
            <ol className="space-y-4">
              {[...delivery.history].reverse().map((entry, index) => (
                <li key={`${entry.changedAt}-${entry.status}-${index}`} className="relative border-l-2 border-[#dedbd3] pl-5">
                  <span className="absolute -left-[.42rem] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#d98500]" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-2"><strong className="text-sm text-[#242424]">{getStatusLabel(DELIVERY_STATUS_LABELS, entry.status)}</strong><span className="text-xs text-[#667085]">{formatDateTime(entry.changedAt)}</span></div>
                  <p className="mt-1 text-sm text-[#667085]">{entry.changedByName}{entry.note ? ` · ${entry.note}` : ""}</p>
                </li>
              ))}
            </ol>
          </AdminSection>
        </div>

        <aside className="space-y-5">
          <AdminSection title="Resumo operacional">
            <dl className="space-y-4">
              <Detail label="Pedido" value={delivery.orderNumber} />
              <Detail label="Unidade" value={unitName} />
              <Detail label="Valor" value={formatCurrency(delivery.orderTotal)} />
              <Detail label="Pagamento" value={getStatusLabel(PAYMENT_METHOD_LABELS, delivery.paymentMethod)} />
              <Detail label="Troco" value={delivery.changeFor ? `Para ${formatCurrency(delivery.changeFor)}` : "Não informado"} />
            </dl>
            <div className="mt-4"><Button className="w-full" href={`/admin/pedidos/${delivery.orderId}`}>Abrir pedido</Button></div>
          </AdminSection>

          <AdminSection title="Responsável e horários">
            <dl className="space-y-4">
              <Detail label="Entregador" value={delivery.driver?.name ?? "Não atribuído"} />
              <Detail label="Contato" value={delivery.driver?.phone ?? "—"} />
              <Detail label="Veículo" value={delivery.driver?.vehicle ?? "Não informado"} />
              <Detail label="Atribuição" value={delivery.assignedAt ? formatDateTime(delivery.assignedAt) : "—"} />
              <Detail label="Saída" value={delivery.departedAt ? formatDateTime(delivery.departedAt) : "—"} />
              <Detail label="Entrega" value={delivery.deliveredAt ? formatDateTime(delivery.deliveredAt) : "—"} />
            </dl>
          </AdminSection>

          <AdminSection title="Observações">
            <p className="text-sm leading-6 text-[#667085]">{delivery.notes ?? "Nenhuma observação operacional."}</p>
            {delivery.failedReason && <div className="mt-3 rounded-lg border border-[#f0b4af] bg-[#fff1f0] p-3 text-sm text-[#9f2017]"><strong className="block">Motivo da falha</strong>{delivery.failedReason}</div>}
          </AdminSection>
        </aside>
      </div>

      {action && <DeliveryActionModal key={`${delivery.id}-${action}`} action={action} delivery={delivery} drivers={drivers} onApply={apply} onClose={() => setAction(null)} />}
    </div>
  );
}

function Detail({ label, value }: { readonly label: string; readonly value: string }) {
  return <div><dt className="text-sm font-medium text-[#667085]">{label}</dt><dd className="mt-1 break-words text-sm font-semibold leading-6 text-[#343434]">{value}</dd></div>;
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
