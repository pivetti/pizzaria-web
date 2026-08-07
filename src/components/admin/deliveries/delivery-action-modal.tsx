"use client";

import { useState } from "react";
import { Button, Modal } from "@/components/admin/ui";
import type { Delivery, DeliveryStatus, Employee } from "@/features/admin/types";

export type DeliveryAction = "ASSIGN" | "DEPART" | "DELIVER" | "FAIL";

interface DeliveryActionModalProps {
  readonly action: DeliveryAction;
  readonly delivery: Delivery;
  readonly drivers: ReadonlyArray<Employee>;
  readonly onApply: (delivery: Delivery, message: string) => void;
  readonly onClose: () => void;
}

const actionCopy: Readonly<Record<DeliveryAction, { title: string; description: string; confirm: string }>> = {
  ASSIGN: { title: "Atribuir entregador", description: "A alteração vale somente nesta tela demonstrativa.", confirm: "Confirmar atribuição" },
  DEPART: { title: "Marcar saída", description: "Confirme que o pedido saiu para entrega. Nenhuma notificação real será enviada.", confirm: "Marcar saída" },
  DELIVER: { title: "Concluir entrega", description: "Confirme a entrega ao cliente. A ação não será persistida.", confirm: "Marcar como entregue" },
  FAIL: { title: "Registrar falha", description: "Informe um motivo operacional para o registro demonstrativo.", confirm: "Registrar falha" },
};

export function DeliveryActionModal({ action, delivery, drivers, onApply, onClose }: DeliveryActionModalProps) {
  const currentDriverId = drivers.some((driver) => driver.id === delivery.driver?.employeeId && driver.status === "ACTIVE") ? delivery.driver?.employeeId ?? "" : "";
  const [driverId, setDriverId] = useState(currentDriverId);
  const [reason, setReason] = useState(delivery.failedReason ?? "");
  const copy = actionCopy[action];
  const valid = action === "ASSIGN" ? drivers.some((driver) => driver.id === driverId && driver.status === "ACTIVE" && driver.unitIds.includes(delivery.unitId)) : action === "FAIL" ? reason.trim().length >= 3 : true;

  function apply() {
    if (!valid) return;
    const changedAt = new Date().toISOString();
    let nextStatus: DeliveryStatus = delivery.status;
    let next: Delivery = delivery;
    let message = "Entrega atualizada apenas nesta demonstração.";

    if (action === "ASSIGN") {
      const employee = drivers.find((driver) => driver.id === driverId);
      if (!employee) return;
      nextStatus = delivery.status === "OUT_FOR_DELIVERY" ? "OUT_FOR_DELIVERY" : "ASSIGNED";
      next = {
        ...delivery,
        status: nextStatus,
        assignedAt: delivery.assignedAt ?? changedAt,
        driver: { employeeId: employee.id, name: employee.name, phone: employee.phone },
      };
      message = `${employee.name} foi atribuído somente no estado local.`;
    }

    if (action === "DEPART") {
      nextStatus = "OUT_FOR_DELIVERY";
      next = { ...delivery, status: nextStatus, departedAt: changedAt };
      message = `${delivery.orderNumber} foi marcado como em rota nesta tela.`;
    }

    if (action === "DELIVER") {
      nextStatus = "DELIVERED";
      next = { ...delivery, status: nextStatus, deliveredAt: changedAt };
      message = `${delivery.orderNumber} foi marcado como entregue nesta tela.`;
    }

    if (action === "FAIL") {
      nextStatus = "FAILED";
      next = { ...delivery, status: nextStatus, failedReason: reason.trim() };
      message = `Falha registrada localmente em ${delivery.orderNumber}.`;
    }

    next = {
      ...next,
      history: [
        ...delivery.history,
        {
          status: nextStatus,
          changedAt,
          changedByName: "Proprietário (demonstração)",
          note: action === "FAIL" ? reason.trim() : action === "ASSIGN" ? "Entregador alterado localmente." : "Ação operacional demonstrativa.",
        },
      ],
    };
    onApply(next, message);
  }

  return (
    <Modal
      footer={<><Button onClick={onClose}>Cancelar</Button><Button disabled={!valid} onClick={apply} variant={action === "FAIL" ? "danger" : "primary"}>{copy.confirm}</Button></>}
      onClose={onClose}
      open
      size="sm"
      title={copy.title}
      description={copy.description}
    >
      {action === "ASSIGN" && (
        <label className="block text-sm font-semibold text-admin-text">
          Entregador
          <select className="mt-2 min-h-11 w-full rounded-lg border border-admin-border bg-admin-surface px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" value={driverId} onChange={(event) => setDriverId(event.target.value)}>
            <option value="">Selecione um entregador</option>
            {drivers.map((driver) => <option disabled={driver.status !== "ACTIVE"} key={driver.id} value={driver.id}>{driver.name} · {driver.status === "ACTIVE" ? "Ativo" : "Indisponível"}</option>)}
          </select>
          <span className="mt-2 block font-normal leading-5 text-admin-muted">A lista contém somente perfis fictícios vinculados a esta unidade. Perfis não ativos ficam indisponíveis.</span>
          {drivers.every((driver) => driver.status !== "ACTIVE") ? <span className="mt-2 block font-semibold text-danger" role="status">Nenhum entregador ativo está disponível nesta unidade.</span> : null}
        </label>
      )}

      {action === "FAIL" && (
        <label className="block text-sm font-semibold text-admin-text">
          Motivo da falha
          <textarea className="mt-2 min-h-28 w-full rounded-lg border border-admin-border bg-admin-surface p-3 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" maxLength={240} placeholder="Ex.: endereço não localizado" value={reason} onChange={(event) => setReason(event.target.value)} />
          <span className="mt-2 block font-normal leading-5 text-admin-muted">Campo obrigatório. O texto ficará apenas no estado local da página.</span>
        </label>
      )}

      {(action === "DEPART" || action === "DELIVER") && (
        <div className="rounded-lg border border-admin-border bg-admin-surface-muted p-4 text-sm leading-6 text-admin-muted">
          <strong className="block text-admin-text">{delivery.orderNumber}</strong>
          {delivery.customerName} · {delivery.address.neighborhood}
        </div>
      )}
    </Modal>
  );
}
