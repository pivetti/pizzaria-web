import Link from "next/link";

export type DashboardAlertPriority = "INFO" | "WARNING" | "CRITICAL";

export interface DashboardAlert {
  id: string;
  title: string;
  description: string;
  priority: DashboardAlertPriority;
  occurredAt?: string;
  occurredAtLabel?: string;
  href?: string;
  actionLabel?: string;
}

export interface AlertsPanelProps {
  alerts: readonly DashboardAlert[];
  title?: string;
  description?: string;
  viewAllHref?: string;
  emptyMessage?: string;
}

const priorityStyles: Record<
  DashboardAlertPriority,
  { label: string; symbol: string; badge: string; border: string }
> = {
  INFO: {
    label: "Informação",
    symbol: "i",
    badge: "bg-blue-100 text-blue-800",
    border: "border-l-blue-600",
  },
  WARNING: {
    label: "Atenção",
    symbol: "!",
    badge: "bg-amber-100 text-amber-900",
    border: "border-l-amber-600",
  },
  CRITICAL: {
    label: "Crítico",
    symbol: "!!",
    badge: "bg-red-100 text-red-900",
    border: "border-l-red-600",
  },
};

function AlertAction({ alert }: { alert: DashboardAlert }) {
  if (!alert.href) {
    return null;
  }

  return (
    <Link
      href={alert.href}
      className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-neutral-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-800"
    >
      {alert.actionLabel ?? "Ver registro"}
      <span className="sr-only">: {alert.title}</span>
    </Link>
  );
}

export function AlertsPanel({
  alerts,
  title = "Atenção necessária",
  description = "Ocorrências que podem exigir uma ação da equipe.",
  viewAllHref,
  emptyMessage = "Nenhum alerta para o período selecionado.",
}: AlertsPanelProps) {
  return (
    <section
      className="rounded-2xl border border-neutral-200 bg-white p-5"
      aria-labelledby="dashboard-alerts-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="dashboard-alerts-heading"
            className="text-lg font-bold text-neutral-950"
          >
            {title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-neutral-600">{description}</p>
        </div>
        {viewAllHref ? (
          <Link
            href={viewAllHref}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-neutral-700 hover:text-neutral-950"
          >
            Ver todos
          </Link>
        ) : null}
      </div>

      {alerts.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {alerts.map((alert) => {
            const priority = priorityStyles[alert.priority];

            return (
              <li
                key={alert.id}
                className={`rounded-xl border border-neutral-200 border-l-4 bg-white p-4 ${priority.border}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`inline-flex min-h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-1 text-xs font-black ${priority.badge}`}
                    aria-hidden="true"
                  >
                    {priority.symbol}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-neutral-950">{alert.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wide ${priority.badge}`}
                      >
                        {priority.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-neutral-600">
                      {alert.description}
                    </p>
                    {alert.occurredAtLabel ? (
                      <time
                        className="mt-2 block text-xs text-neutral-500"
                        dateTime={alert.occurredAt}
                      >
                        {alert.occurredAtLabel}
                      </time>
                    ) : null}
                    <AlertAction alert={alert} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl bg-emerald-50 p-5 text-sm font-medium text-emerald-900">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
