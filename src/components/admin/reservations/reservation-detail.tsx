"use client";

import { useState } from "react";
import { AdminSection } from "@/components/admin/modules/admin-page";
import { Button, StatusBadge, type StatusBadgeTone } from "@/components/admin/ui";
import type { Reservation, ReservationOrigin, ReservationStatus, RestaurantTable } from "@/features/admin/types";
import { formatDateTime, formatDuration, getStatusLabel, RESERVATION_STATUS_LABELS } from "@/features/admin/utils/format";
import { ReservationActionModal, type ReservationAction } from "./reservation-action-modal";

interface ReservationDetailProps {
  readonly initialReservation: Reservation;
  readonly tables: ReadonlyArray<RestaurantTable>;
  readonly unitName: string;
}

export function ReservationDetail({ initialReservation, tables, unitName }: ReservationDetailProps) {
  const [reservation, setReservation] = useState(initialReservation);
  const [action, setAction] = useState<ReservationAction | null>(null);
  const [feedback, setFeedback] = useState("");
  const active = !(["COMPLETED", "NO_SHOW", "CANCELED"] as ReadonlyArray<ReservationStatus>).includes(reservation.status);

  function apply(next: Reservation, message: string) {
    setReservation(next);
    setAction(null);
    setFeedback(message);
  }

  return (
    <div className="space-y-5">
      {feedback && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{feedback} A alteração será descartada ao recarregar.</div>}

      <section className="rounded-xl border border-admin-border bg-admin-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3"><StatusBadge tone={reservationTone(reservation.status)}>{getStatusLabel(RESERVATION_STATUS_LABELS, reservation.status)}</StatusBadge><span className="text-sm text-admin-muted">{formatDateTime(reservation.startsAt)} · {formatDuration(reservation.durationMinutes)}</span></div>
          <div className="flex flex-wrap gap-2">
            {reservation.status === "PENDING" && <Button variant="primary" onClick={() => setAction("CONFIRM")}>Confirmar</Button>}
            {reservation.status === "CONFIRMED" && <Button variant="primary" onClick={() => setAction("ARRIVE")}>Registrar chegada</Button>}
            {reservation.status === "ARRIVED" && <Button variant="primary" onClick={() => setAction("SEAT")}>Acomodar</Button>}
            {reservation.status === "SEATED" && <Button variant="primary" onClick={() => setAction("COMPLETE")}>Concluir</Button>}
            <Button onClick={() => setAction("RESCHEDULE")}>Trocar mesa/horário</Button>
            <Button onClick={() => setAction("NOTE")}>Adicionar nota</Button>
            {(reservation.status === "PENDING" || reservation.status === "CONFIRMED") && <Button variant="danger" onClick={() => setAction("NO_SHOW")}>Marcar ausência</Button>}
            {active && <Button variant="danger" onClick={() => setAction("CANCEL")}>Cancelar</Button>}
          </div>
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-5">
          <AdminSection title="Cliente e contato" description="Dados fictícios exibidos apenas para contexto operacional.">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail label="Nome" value={reservation.customerName} />
              <Detail label="Telefone" value={reservation.customerPhone} />
              <Detail label="E-mail" value={reservation.customerEmail ?? "Não informado"} />
              <Detail label="Origem" value={originLabel(reservation.origin)} />
            </dl>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-admin-border pt-4">
              <a className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover" href={`tel:${reservation.customerPhone.replace(/\D/g, "")}`}>Ligar</a>
              {reservation.customerEmail && <a className="inline-flex min-h-10 items-center rounded-lg border border-admin-border px-4 text-sm font-semibold text-admin-text hover:bg-admin-surface-muted" href={`mailto:${reservation.customerEmail}`}>Enviar e-mail</a>}
            </div>
          </AdminSection>

          <AdminSection title="Programação da reserva">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Início" value={formatDateTime(reservation.startsAt)} />
              <Detail label="Duração" value={formatDuration(reservation.durationMinutes)} />
              <Detail label="Pessoas" value={String(reservation.partySize)} />
              <Detail label="Mesa" value={reservation.tableName ?? "A definir"} />
              <Detail label="Área" value={reservation.area ?? "A definir"} />
              <Detail label="Unidade" value={unitName} />
            </dl>
          </AdminSection>

          <AdminSection title="Histórico de status" description="Eventos demonstrativos, incluindo ações locais desta sessão.">
            <ol className="space-y-4">
              {[...reservation.history].reverse().map((entry, index) => (
                <li className="relative border-l-2 border-admin-border pl-5" key={`${entry.changedAt}-${entry.status}-${index}`}>
                  <span aria-hidden="true" className="absolute -left-[.42rem] top-1 h-3 w-3 rounded-full border-2 border-admin-surface bg-primary" />
                  <div className="flex flex-wrap items-center gap-2"><strong className="text-sm text-admin-text">{getStatusLabel(RESERVATION_STATUS_LABELS, entry.status)}</strong><span className="text-xs text-admin-muted">{formatDateTime(entry.changedAt)}</span></div>
                  <p className="mt-1 text-sm leading-6 text-admin-muted">{entry.changedByName}{entry.note ? ` · ${entry.note}` : ""}</p>
                </li>
              ))}
            </ol>
          </AdminSection>
        </div>

        <aside className="space-y-5">
          <AdminSection title="Contexto">
            <dl className="space-y-4">
              <Detail label="Código" value={reservation.code} />
              <Detail label="Ocasião" value={reservation.occasion ?? "Não informada"} />
              <Detail label="Criada em" value={formatDateTime(reservation.createdAt)} />
            </dl>
          </AdminSection>
          <AdminSection title="Observações do cliente"><p className="whitespace-pre-line text-sm leading-6 text-admin-muted">{reservation.notes ?? "Nenhuma observação informada."}</p></AdminSection>
          <AdminSection title="Notas internas"><p className="whitespace-pre-line text-sm leading-6 text-admin-muted">{reservation.internalNotes ?? "Nenhuma nota interna registrada."}</p><div className="mt-4"><Button className="w-full" onClick={() => setAction("NOTE")}>Adicionar nota</Button></div></AdminSection>
          <AdminSection title="Mesa vinculada">
            {reservation.tableId ? <div className="rounded-lg bg-admin-surface-muted p-4"><strong className="text-sm text-admin-text">{reservation.tableName}</strong><p className="mt-1 text-sm text-admin-muted">{reservation.area} · {tables.find((table) => table.id === reservation.tableId)?.capacity ?? reservation.partySize} lugares</p></div> : <p className="text-sm leading-6 text-admin-muted">Nenhuma mesa definida. Use “Trocar mesa/horário” para selecionar uma opção disponível.</p>}
          </AdminSection>
        </aside>
      </div>

      {action && <ReservationActionModal key={`${reservation.id}-${action}`} action={action} reservation={reservation} tables={tables} onApply={apply} onClose={() => setAction(null)} />}
    </div>
  );
}

function Detail({ label, value }: { readonly label: string; readonly value: string }) {
  return <div><dt className="text-sm font-medium text-admin-muted">{label}</dt><dd className="mt-1 break-words text-sm font-semibold leading-6 text-admin-text">{value}</dd></div>;
}

function reservationTone(status: ReservationStatus): StatusBadgeTone {
  if (status === "SEATED" || status === "COMPLETED") return "success";
  if (status === "NO_SHOW" || status === "CANCELED") return "danger";
  if (status === "PENDING") return "warning";
  return status === "ARRIVED" || status === "CONFIRMED" ? "info" : "neutral";
}

function originLabel(origin: ReservationOrigin) {
  const labels: Readonly<Record<ReservationOrigin, string>> = { WEBSITE: "Site", WHATSAPP: "WhatsApp", PHONE: "Telefone", COUNTER: "Balcão", ADMIN: "Painel" };
  return labels[origin];
}
