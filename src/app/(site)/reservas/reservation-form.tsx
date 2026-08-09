"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type ReservationRequest = {
  name: string;
  date: string;
  time: string;
  partySize: string;
  notes: string;
};

export function buildReservationMessage(request: ReservationRequest) {
  const sections = [
    "Olá! Gostaria de solicitar uma reserva na Chefia Pizzaria.",
    `Nome:\n${request.name}`,
    `Data:\n${formatDate(request.date)}`,
    `Horário:\n${request.time}`,
    `Quantidade de pessoas:\n${request.partySize}`,
  ];

  if (request.notes) sections.push(`Observações:\n${request.notes}`);

  return sections.join("\n\n");
}

export function ReservationForm() {
  const minimumDate = todayInSaoPaulo();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const request: ReservationRequest = {
      name: String(data.get("name") ?? "").trim(),
      date: String(data.get("date") ?? ""),
      time: String(data.get("time") ?? ""),
      partySize: String(data.get("partySize") ?? ""),
      notes: String(data.get("notes") ?? "").trim(),
    };
    const whatsappUrl = buildWhatsAppUrl(site.whatsappUrl, buildReservationMessage(request));

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <form
      className="card bg-background p-5 sm:p-7"
      aria-describedby="reservation-explanation reservation-confirmation"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-x-5 sm:grid-cols-2">
        <label className="block font-semibold sm:col-span-2" htmlFor="reservation-name">
          Nome
          <RequiredMark />
          <input
            className="field-control mt-2 font-normal"
            id="reservation-name"
            name="name"
            type="text"
            autoComplete="name"
            required
          />
        </label>

        <label className="mt-5 block font-semibold" htmlFor="reservation-date">
          Data
          <RequiredMark />
          <input
            className="field-control mt-2 font-normal"
            id="reservation-date"
            min={minimumDate}
            name="date"
            type="date"
            required
          />
        </label>

        <label className="mt-5 block font-semibold" htmlFor="reservation-time">
          Horário
          <RequiredMark />
          <input
            className="field-control mt-2 font-normal"
            id="reservation-time"
            name="time"
            type="time"
            required
          />
        </label>

        <label className="mt-5 block font-semibold sm:col-span-2" htmlFor="reservation-party-size">
          Quantidade de pessoas
          <RequiredMark />
          <input
            className="field-control mt-2 font-normal"
            id="reservation-party-size"
            name="partySize"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
          />
        </label>

        <label className="mt-5 block font-semibold sm:col-span-2" htmlFor="reservation-notes">
          Observações <span className="font-normal text-muted">(opcional)</span>
          <textarea
            className="field-control mt-2 min-h-28 resize-y font-normal"
            id="reservation-notes"
            name="notes"
            maxLength={500}
          />
        </label>
      </div>

      <p id="reservation-explanation" className="mt-5 text-sm leading-6 text-muted">
        Ao continuar, o WhatsApp será aberto com os dados acima. Revise a mensagem e escolha se deseja enviá-la.
      </p>
      <p id="reservation-confirmation" className="mt-2 text-sm font-semibold leading-6 text-foreground">
        A solicitação não garante a reserva. A equipe da Chefia confirmará a disponibilidade pelo WhatsApp.
      </p>

      <div className="mt-6">
        <Button type="submit">
          Abrir WhatsApp com a solicitação
          <span className="sr-only"> (abre em nova aba)</span>
        </Button>
      </div>
    </form>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function todayInSaoPaulo() {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
    year: "numeric",
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

function RequiredMark() {
  return (
    <>
      <span className="text-danger" aria-hidden="true">
        {" "}*
      </span>
      <span className="sr-only"> (obrigatório)</span>
    </>
  );
}
