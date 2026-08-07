"use client";

import { useState } from "react";
import { Button, Modal } from "@/components/admin/ui";
import type { Reservation, ReservationStatus, RestaurantTable } from "@/features/admin/types";

export type ReservationAction = "CONFIRM" | "ARRIVE" | "SEAT" | "COMPLETE" | "NO_SHOW" | "CANCEL" | "RESCHEDULE" | "NOTE";

interface ReservationActionModalProps {
  readonly action: ReservationAction;
  readonly reservation: Reservation;
  readonly tables: ReadonlyArray<RestaurantTable>;
  readonly onApply: (reservation: Reservation, message: string) => void;
  readonly onClose: () => void;
}

const actionCopy: Readonly<Record<ReservationAction, { title: string; description: string; confirm: string; danger?: boolean }>> = {
  CONFIRM: { title: "Confirmar reserva", description: "A confirmação ficará apenas nesta tela demonstrativa.", confirm: "Confirmar reserva" },
  ARRIVE: { title: "Registrar chegada", description: "Confirme que o grupo chegou à unidade.", confirm: "Marcar chegada" },
  SEAT: { title: "Acomodar grupo", description: "Selecione a mesa usada nesta simulação.", confirm: "Marcar como acomodado" },
  COMPLETE: { title: "Concluir reserva", description: "Encerre o atendimento demonstrativo desta reserva.", confirm: "Concluir reserva" },
  NO_SHOW: { title: "Registrar ausência", description: "A reserva será marcada localmente como não compareceu.", confirm: "Marcar ausência", danger: true },
  CANCEL: { title: "Cancelar reserva", description: "O cancelamento demonstrativo exige um motivo.", confirm: "Cancelar reserva", danger: true },
  RESCHEDULE: { title: "Alterar mesa e horário", description: "Ajuste a programação somente no estado local.", confirm: "Aplicar alteração" },
  NOTE: { title: "Adicionar nota interna", description: "A nota ficará visível apenas nesta sessão.", confirm: "Adicionar nota" },
};

const statusByAction: Partial<Record<ReservationAction, ReservationStatus>> = {
  CONFIRM: "CONFIRMED",
  ARRIVE: "ARRIVED",
  SEAT: "SEATED",
  COMPLETE: "COMPLETED",
  NO_SHOW: "NO_SHOW",
  CANCEL: "CANCELED",
};

export function ReservationActionModal({ action, reservation, tables, onApply, onClose }: ReservationActionModalProps) {
  const [tableId, setTableId] = useState(reservation.tableId ?? "");
  const [startsAt, setStartsAt] = useState(reservation.startsAt.slice(0, 16));
  const [duration, setDuration] = useState(String(reservation.durationMinutes));
  const [note, setNote] = useState("");
  const copy = actionCopy[action];
  const parsedDuration = Number(duration);
  const valid = action === "SEAT"
    ? Boolean(tableId)
    : action === "RESCHEDULE"
      ? Boolean(startsAt) && parsedDuration >= 30
      : action === "CANCEL" || action === "NOTE"
        ? note.trim().length >= 3
        : true;

  function apply() {
    if (!valid) return;
    const changedAt = new Date().toISOString();
    const status = statusByAction[action] ?? reservation.status;
    const selectedTable = tables.find((table) => table.id === tableId);
    let next: Reservation = reservation;
    let message = "Reserva atualizada somente nesta demonstração.";

    if (statusByAction[action]) {
      next = { ...next, status };
      message = `${reservation.code} foi atualizado para ${statusLabel(status)} apenas nesta tela.`;
    }

    if (action === "SEAT" && selectedTable) {
      next = { ...next, tableId: selectedTable.id, tableName: selectedTable.name, area: selectedTable.area };
    }

    if (action === "RESCHEDULE") {
      next = {
        ...next,
        startsAt: `${startsAt}:00-03:00`,
        durationMinutes: parsedDuration,
        tableId: selectedTable?.id,
        tableName: selectedTable?.name,
        area: selectedTable?.area,
      };
      message = `${reservation.code} teve mesa e horário alterados localmente.`;
    }

    if (action === "NOTE") {
      next = { ...next, internalNotes: [reservation.internalNotes, note.trim()].filter(Boolean).join("\n") };
      message = `Nota interna adicionada localmente a ${reservation.code}.`;
    }

    if (action === "CANCEL") {
      next = { ...next, internalNotes: [reservation.internalNotes, `Motivo do cancelamento: ${note.trim()}`].filter(Boolean).join("\n") };
    }

    next = {
      ...next,
      history: [
        ...reservation.history,
        {
          status,
          changedAt,
          changedByName: "Proprietário (demonstração)",
          note: action === "RESCHEDULE"
            ? `Nova data: ${startsAt}; mesa: ${selectedTable?.name ?? "sem mesa"}.`
            : action === "NOTE" || action === "CANCEL"
              ? note.trim()
              : "Ação local demonstrativa.",
        },
      ],
    };
    onApply(next, message);
  }

  return (
    <Modal
      footer={<><Button onClick={onClose}>Cancelar</Button><Button disabled={!valid} onClick={apply} variant={copy.danger ? "danger" : "primary"}>{copy.confirm}</Button></>}
      onClose={onClose}
      open
      size="sm"
      title={copy.title}
      description={copy.description}
    >
      {(action === "SEAT" || action === "RESCHEDULE") && (
        <label className="block text-sm font-semibold text-admin-text">
          Mesa
          <select className="mt-2 min-h-11 w-full rounded-lg border border-admin-border bg-admin-surface px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" value={tableId} onChange={(event) => setTableId(event.target.value)}>
            <option value="">Sem mesa definida</option>
            {tables.map((table) => <option disabled={!table.active || table.temporarilyUnavailable} key={table.id} value={table.id}>{table.name} · {table.area} · {table.capacity} lugares{table.temporarilyUnavailable ? " · indisponível" : ""}</option>)}
          </select>
        </label>
      )}

      {action === "RESCHEDULE" && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-admin-text">Data e hora<input className="mt-2 min-h-11 w-full rounded-lg border border-admin-border px-3 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" type="datetime-local" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} /></label>
          <label className="block text-sm font-semibold text-admin-text">Duração (min)<input className="mt-2 min-h-11 w-full rounded-lg border border-admin-border px-3 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" min="30" step="15" type="number" value={duration} onChange={(event) => setDuration(event.target.value)} /></label>
        </div>
      )}

      {(action === "CANCEL" || action === "NOTE") && (
        <label className="block text-sm font-semibold text-admin-text">
          {action === "CANCEL" ? "Motivo do cancelamento" : "Nota interna"}
          <textarea className="mt-2 min-h-28 w-full rounded-lg border border-admin-border p-3 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" maxLength={300} placeholder={action === "CANCEL" ? "Informe o motivo" : "Registre uma observação para a equipe"} value={note} onChange={(event) => setNote(event.target.value)} />
          <span className="mt-2 block font-normal text-admin-muted">Mínimo de 3 caracteres. Nenhum dado será persistido.</span>
        </label>
      )}

      {!(["SEAT", "RESCHEDULE", "CANCEL", "NOTE"] as ReadonlyArray<ReservationAction>).includes(action) && (
        <div className="rounded-lg border border-admin-border bg-admin-surface-muted p-4 text-sm leading-6 text-admin-muted"><strong className="block text-admin-text">{reservation.code}</strong>{reservation.customerName} · {reservation.partySize} pessoas</div>
      )}
    </Modal>
  );
}

function statusLabel(status: ReservationStatus) {
  const labels: Readonly<Record<ReservationStatus, string>> = {
    PENDING: "pendente",
    CONFIRMED: "confirmada",
    ARRIVED: "chegada registrada",
    SEATED: "acomodada",
    COMPLETED: "concluída",
    NO_SHOW: "não compareceu",
    CANCELED: "cancelada",
  };
  return labels[status];
}
