"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, EmptyState, StatusBadge, type StatusBadgeTone } from "@/components/admin/ui";
import { useAdminUnitFilter } from "@/components/admin/layout/use-admin-unit-filter";
import type { Reservation, ReservationStatus, RestaurantTable, StoreUnit } from "@/features/admin/types";
import { formatDateTime, formatDuration, formatTime, getStatusLabel, RESERVATION_STATUS_LABELS } from "@/features/admin/utils/format";
import { ReservationActionModal, type ReservationAction } from "./reservation-action-modal";

export type ReservationView = "LIST" | "DAY" | "WEEK";

interface ReservationManagerProps {
  readonly reservations: ReadonlyArray<Reservation>;
  readonly units: ReadonlyArray<StoreUnit>;
  readonly tables: ReadonlyArray<RestaurantTable>;
  readonly initialView?: ReservationView;
  readonly initialUnitId?: string;
}

const statuses: ReadonlyArray<ReservationStatus> = ["PENDING", "CONFIRMED", "ARRIVED", "SEATED", "COMPLETED", "NO_SHOW", "CANCELED"];

export function ReservationManager({ reservations: initialReservations, units, tables, initialView = "LIST", initialUnitId }: ReservationManagerProps) {
  const [reservations, setReservations] = useState<ReadonlyArray<Reservation>>(initialReservations);
  const [view, setView] = useState<ReservationView>(initialView);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReservationStatus | "ALL">("ALL");
  const { unitId, selectUnit: setUnitId } = useAdminUnitFilter({ initialUnitId, units });
  const [selectedDate, setSelectedDate] = useState("2026-07-25");
  const [dialog, setDialog] = useState<{ reservationId: string; action: ReservationAction } | null>(null);
  const [feedback, setFeedback] = useState("");
  const week = useMemo(() => weekKeys(selectedDate), [selectedDate]);

  const filtered = useMemo(() => {
    const normalized = normalize(query);
    return [...reservations]
      .filter((reservation) => {
        const searchValue = normalize([reservation.code, reservation.customerName, reservation.customerPhone, reservation.customerEmail ?? "", reservation.tableName ?? "", reservation.area ?? ""].join(" "));
        const matchesSearch = !normalized || searchValue.includes(normalized);
        const matchesStatus = status === "ALL" || reservation.status === status;
        const matchesUnit = unitId === "ALL" || reservation.unitId === unitId;
        const dateKey = reservation.startsAt.slice(0, 10);
        const matchesDate = view === "LIST" || (view === "DAY" ? dateKey === selectedDate : week.includes(dateKey));
        return matchesSearch && matchesStatus && matchesUnit && matchesDate;
      })
      .sort((left, right) => left.startsAt.localeCompare(right.startsAt));
  }, [query, reservations, selectedDate, status, unitId, view, week]);

  const selected = dialog ? reservations.find((reservation) => reservation.id === dialog.reservationId) : undefined;
  const selectedTables = selected ? tables.filter((table) => table.unitId === selected.unitId) : [];

  function openAction(reservationId: string, action: ReservationAction) {
    setDialog({ reservationId, action });
  }

  function applyReservation(next: Reservation, message: string) {
    setReservations((current) => current.map((reservation) => reservation.id === next.id ? next : reservation));
    setDialog(null);
    setFeedback(message);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-admin-border bg-admin-surface p-4" aria-label="Controles das reservas">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(15rem,1fr)_13rem_14rem_11rem]">
            <label className="block text-sm font-semibold text-admin-text"><span className="sr-only">Buscar reservas</span><input className="min-h-11 w-full rounded-lg border border-admin-border px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" type="search" placeholder="Buscar código, cliente ou telefone" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <label className="block text-sm font-semibold text-admin-text"><span className="sr-only">Filtrar por status</span><select className="min-h-11 w-full rounded-lg border border-admin-border bg-admin-surface px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" value={status} onChange={(event) => setStatus(event.target.value as ReservationStatus | "ALL")}><option value="ALL">Todos os status</option>{statuses.map((item) => <option key={item} value={item}>{getStatusLabel(RESERVATION_STATUS_LABELS, item)}</option>)}</select></label>
            <label className="block text-sm font-semibold text-admin-text"><span className="sr-only">Filtrar por unidade</span><select className="min-h-11 w-full rounded-lg border border-admin-border bg-admin-surface px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" value={unitId} onChange={(event) => setUnitId(event.target.value)}><option value="ALL">Todas as unidades</option>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></label>
            {view !== "LIST" && <label className="block text-sm font-semibold text-admin-text"><span className="sr-only">Data de referência</span><input className="min-h-11 w-full rounded-lg border border-admin-border px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label>}
          </div>
          <div className="inline-flex w-full rounded-lg border border-admin-border bg-admin-surface-muted p-1 sm:w-auto" aria-label="Modo de visualização">
            {(["LIST", "DAY", "WEEK"] as const).map((item) => <button aria-pressed={view === item} className={`min-h-10 flex-1 rounded-md px-3 text-sm font-semibold sm:flex-none ${view === item ? "bg-admin-surface text-primary shadow-sm" : "text-admin-muted hover:text-admin-text"}`} key={item} onClick={() => setView(item)} type="button">{item === "LIST" ? "Lista" : item === "DAY" ? "Dia" : "Semana"}</button>)}
          </div>
        </div>
        <p className="mt-3 text-xs text-admin-muted" aria-live="polite">{filtered.length} {filtered.length === 1 ? "reserva encontrada" : "reservas encontradas"}</p>
      </section>

      {feedback && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{feedback} Nenhuma alteração foi persistida.</div>}

      {filtered.length === 0 ? (
        <section className="rounded-xl border border-admin-border bg-admin-surface py-8"><EmptyState icon="reservations" title="Nenhuma reserva encontrada" description="Ajuste a data, a busca ou os filtros para consultar outros registros fictícios." /></section>
      ) : view === "LIST" ? (
        <ReservationList reservations={filtered} onAction={openAction} />
      ) : view === "DAY" ? (
        <DayView date={selectedDate} reservations={filtered} onAction={openAction} />
      ) : (
        <WeekView dates={week} reservations={filtered} onAction={openAction} />
      )}

      {selected && dialog && <ReservationActionModal key={`${selected.id}-${dialog.action}`} action={dialog.action} reservation={selected} tables={selectedTables} onApply={applyReservation} onClose={() => setDialog(null)} />}
    </div>
  );
}

function ReservationList({ reservations, onAction }: { readonly reservations: ReadonlyArray<Reservation>; readonly onAction: (id: string, action: ReservationAction) => void }) {
  return <section className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface" aria-label="Lista de reservas"><div className="hidden overflow-x-auto lg:block"><table className="w-full border-collapse text-left text-sm"><caption className="sr-only">Reservas demonstrativas</caption><thead className="bg-admin-surface-muted text-xs font-semibold uppercase tracking-[.04em] text-admin-muted"><tr><th className="px-4 py-3">Reserva</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Data e hora</th><th className="px-4 py-3">Grupo</th><th className="px-4 py-3">Mesa</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Ações</th></tr></thead><tbody className="divide-y divide-admin-border">{reservations.map((reservation) => <tr className="hover:bg-admin-surface-muted" key={reservation.id}><td className="px-4 py-3"><Link className="font-bold text-primary hover:underline" href={`/admin/reservas/${reservation.id}`}>{reservation.code}</Link></td><td className="px-4 py-3"><strong>{reservation.customerName}</strong><span className="block text-xs text-admin-muted">{reservation.customerPhone}</span></td><td className="whitespace-nowrap px-4 py-3">{formatDateTime(reservation.startsAt)}</td><td className="px-4 py-3">{reservation.partySize} pessoas</td><td className="px-4 py-3">{reservation.tableName ?? "A definir"}</td><td className="px-4 py-3"><StatusBadge tone={reservationTone(reservation.status)}>{getStatusLabel(RESERVATION_STATUS_LABELS, reservation.status)}</StatusBadge></td><td className="px-4 py-3"><ReservationActions compact reservation={reservation} onAction={onAction} /></td></tr>)}</tbody></table></div><div className="divide-y divide-admin-border lg:hidden">{reservations.map((reservation) => <div className="p-4" key={reservation.id}><ReservationCard reservation={reservation} onAction={onAction} /></div>)}</div></section>;
}

function DayView({ date, reservations, onAction }: { readonly date: string; readonly reservations: ReadonlyArray<Reservation>; readonly onAction: (id: string, action: ReservationAction) => void }) {
  return <section className="rounded-xl border border-admin-border bg-admin-surface"><header className="border-b border-admin-border px-4 py-4 sm:px-5"><h2 className="font-semibold text-admin-text">{formatDayHeading(date)}</h2><p className="mt-1 text-sm text-admin-muted">Agenda do dia em ordem cronológica.</p></header><div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">{reservations.map((reservation) => <ReservationCard key={reservation.id} reservation={reservation} onAction={onAction} />)}</div></section>;
}

function WeekView({ dates, reservations, onAction }: { readonly dates: ReadonlyArray<string>; readonly reservations: ReadonlyArray<Reservation>; readonly onAction: (id: string, action: ReservationAction) => void }) {
  return <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">{dates.map((date) => { const items = reservations.filter((reservation) => reservation.startsAt.slice(0, 10) === date); return <section className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface-muted" key={date}><header className="border-b border-admin-border bg-admin-surface px-3 py-3"><h2 className="text-sm font-semibold text-admin-text">{formatDayHeading(date)}</h2><p className="mt-1 text-xs text-admin-muted">{items.length} {items.length === 1 ? "reserva" : "reservas"}</p></header><div className="space-y-3 p-3">{items.length ? items.map((reservation) => <ReservationCard compact key={reservation.id} reservation={reservation} onAction={onAction} />) : <p className="py-8 text-center text-sm text-admin-muted">Agenda livre.</p>}</div></section>; })}</div>;
}

function ReservationCard({ reservation, onAction, compact = false }: { readonly reservation: Reservation; readonly onAction: (id: string, action: ReservationAction) => void; readonly compact?: boolean }) {
  return <article className="rounded-lg border border-admin-border bg-admin-surface p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><Link className="font-bold text-primary hover:underline" href={`/admin/reservas/${reservation.id}`}>{reservation.code}</Link><p className="mt-1 text-sm font-semibold text-admin-text">{reservation.customerName}</p></div><StatusBadge tone={reservationTone(reservation.status)}>{getStatusLabel(RESERVATION_STATUS_LABELS, reservation.status)}</StatusBadge></div><dl className="mt-4 grid gap-2 text-sm"><Row label="Horário" value={`${formatTime(reservation.startsAt)} · ${formatDuration(reservation.durationMinutes)}`} /><Row label="Grupo" value={`${reservation.partySize} pessoas`} /><Row label="Mesa" value={reservation.tableName ?? "A definir"} />{!compact && <Row label="Contato" value={reservation.customerPhone} />}</dl><ReservationActions compact={compact} reservation={reservation} onAction={onAction} /></article>;
}

function ReservationActions({ reservation, onAction, compact = false }: { readonly reservation: Reservation; readonly onAction: (id: string, action: ReservationAction) => void; readonly compact?: boolean }) {
  const primary = nextAction(reservation.status);
  const active = !(["COMPLETED", "NO_SHOW", "CANCELED"] as ReadonlyArray<ReservationStatus>).includes(reservation.status);
  return <div className={`${compact ? "mt-3" : "mt-4 border-t border-admin-border pt-3"} flex flex-wrap gap-2`}>{primary && <Button size="sm" variant="primary" onClick={() => onAction(reservation.id, primary.action)}>{primary.label}</Button>}{!compact && <><Button size="sm" onClick={() => onAction(reservation.id, "RESCHEDULE")}>Mesa/horário</Button><Button size="sm" onClick={() => onAction(reservation.id, "NOTE")}>Nota</Button>{(reservation.status === "PENDING" || reservation.status === "CONFIRMED") && <Button size="sm" variant="danger" onClick={() => onAction(reservation.id, "NO_SHOW")}>Ausência</Button>}{active && <Button size="sm" variant="danger" onClick={() => onAction(reservation.id, "CANCEL")}>Cancelar</Button>}</>}</div>;
}

function Row({ label, value }: { readonly label: string; readonly value: string }) { return <div className="flex justify-between gap-3"><dt className="text-admin-muted">{label}</dt><dd className="text-right font-medium text-admin-text">{value}</dd></div>; }

function nextAction(status: ReservationStatus): { action: ReservationAction; label: string } | null {
  if (status === "PENDING") return { action: "CONFIRM", label: "Confirmar" };
  if (status === "CONFIRMED") return { action: "ARRIVE", label: "Registrar chegada" };
  if (status === "ARRIVED") return { action: "SEAT", label: "Acomodar" };
  if (status === "SEATED") return { action: "COMPLETE", label: "Concluir" };
  return null;
}

function reservationTone(status: ReservationStatus): StatusBadgeTone {
  if (status === "SEATED" || status === "COMPLETED") return "success";
  if (status === "NO_SHOW" || status === "CANCELED") return "danger";
  if (status === "PENDING") return "warning";
  return status === "ARRIVED" || status === "CONFIRMED" ? "info" : "neutral";
}

function weekKeys(selectedDate: string) {
  const reference = new Date(`${selectedDate}T12:00:00Z`);
  const weekday = reference.getUTCDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(reference);
    date.setUTCDate(reference.getUTCDate() + mondayOffset + index);
    return date.toISOString().slice(0, 10);
  });
}

function formatDayHeading(date: string) {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}
