"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { AdminNotification, AlertPriority } from "@/features/admin/types";
import { ALERT_PRIORITY_LABELS, formatDateTime, getStatusLabel, NOTIFICATION_TYPE_LABELS } from "@/features/admin/utils/format";

type Filter = "ALL" | "UNREAD" | AlertPriority;

export function NotificationCenter({ notifications }: { notifications: ReadonlyArray<AdminNotification> }) {
  const [items, setItems] = useState(() => notifications.map((item) => ({ ...item, locallyRead: Boolean(item.readAt) })));
  const [filter, setFilter] = useState<Filter>("ALL");
  const [notice, setNotice] = useState("");
  const visible = useMemo(() => items.filter((item) => filter === "ALL" || filter === "UNREAD" ? (filter === "ALL" || !item.locallyRead) : item.priority === filter), [filter, items]);
  const unread = items.filter((item) => !item.locallyRead).length;

  function markRead(id: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, locallyRead: true } : item));
    setNotice("Notificação marcada como lida nesta sessão.");
  }

  function markAll() {
    setItems((current) => current.map((item) => ({ ...item, locallyRead: true })));
    setNotice("Todas as notificações foram marcadas como lidas nesta sessão.");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-[#dedbd3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar notificações">
          {(["ALL", "UNREAD", "INFO", "WARNING", "CRITICAL"] as const).map((value) => <button type="button" key={value} onClick={() => setFilter(value)} aria-pressed={filter === value} className={`min-h-10 rounded-full border px-3 text-sm font-semibold ${filter === value ? "border-[#d98500] bg-[#fff4cf] text-[#654000]" : "border-[#cbc8c0] bg-white text-[#475467]"}`}>{value === "ALL" ? "Todas" : value === "UNREAD" ? `Não lidas (${unread})` : value === "INFO" ? "Informações" : value === "WARNING" ? "Atenção" : "Críticas"}</button>)}
        </div>
        <button type="button" onClick={markAll} disabled={unread === 0} className="min-h-10 rounded-lg border border-[#cbc8c0] px-3 text-sm font-semibold disabled:opacity-45">Marcar todas como lidas</button>
      </div>
      {notice && <div role="status" className="rounded-lg border border-[#d7c17c] bg-[#fff9e8] p-3 text-sm text-[#654c00]">{notice}</div>}
      <section className="overflow-hidden rounded-xl border border-[#dedbd3] bg-white" aria-label="Lista de notificações">
        {visible.length ? <ul className="divide-y divide-[#ebe8e1]">{visible.map((item) => <li key={item.id} className={`border-l-4 p-4 sm:p-5 ${priorityBorder(item.priority)} ${item.locallyRead ? "bg-white" : "bg-[#fffdf5]"}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-1 text-xs font-semibold ${priorityBadge(item.priority)}`}>{getStatusLabel(ALERT_PRIORITY_LABELS, item.priority)}</span><span className="text-xs font-medium text-[#667085]">{getStatusLabel(NOTIFICATION_TYPE_LABELS, item.type)}</span>{!item.locallyRead && <span className="rounded-full bg-[#f5a000] px-2 py-0.5 text-[.68rem] font-bold text-[#242424]">NOVA</span>}</div>
              <h2 className="mt-2 font-semibold text-[#242424]">{item.title}</h2><p className="mt-1 text-sm leading-6 text-[#667085]">{item.message}</p><time className="mt-2 block text-xs text-[#667085]" dateTime={item.createdAt}>{formatDateTime(item.createdAt)}</time>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">{!item.locallyRead && <button type="button" onClick={() => markRead(item.id)} className="min-h-10 rounded-lg border border-[#cbc8c0] px-3 text-sm font-semibold">Marcar como lida</button>}{item.relatedEntity && <Link href={item.relatedEntity.href} className="inline-flex min-h-10 items-center rounded-lg bg-[#242424] px-3 text-sm font-semibold text-white">Abrir registro</Link>}</div>
          </div>
        </li>)}</ul> : <p className="p-12 text-center text-sm text-[#667085]">Nenhuma notificação corresponde ao filtro selecionado.</p>}
      </section>
      <p className="text-xs text-[#667085]">As alterações de leitura são locais e serão descartadas ao recarregar.</p>
    </div>
  );
}

function priorityBorder(priority: AlertPriority) { return priority === "CRITICAL" ? "border-l-[#b42318]" : priority === "WARNING" ? "border-l-[#d98500]" : "border-l-[#2563eb]"; }
function priorityBadge(priority: AlertPriority) { return priority === "CRITICAL" ? "border-[#edb4ae] bg-[#fff1f0] text-[#9f2017]" : priority === "WARNING" ? "border-[#edd28e] bg-[#fff8e5] text-[#805100]" : "border-[#b9cdfa] bg-[#eff4ff] text-[#254e9b]"; }
