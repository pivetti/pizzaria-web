import type { ReactNode } from "react";

export type AdminPageMetric = {
  label: string;
  value: string;
  detail?: string;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
};

export function AdminPage({
  title,
  description,
  eyebrow,
  actions,
  metrics,
  children,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  actions?: ReactNode;
  metrics?: readonly AdminPageMetric[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">{eyebrow}</p>}
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.025em] text-admin-text sm:text-[1.75rem]">{title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-admin-muted sm:text-base">{description}</p>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>

      {metrics && metrics.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={`Indicadores de ${title}`}>
          {metrics.map((metric) => <Metric key={metric.label} metric={metric} />)}
        </section>
      )}

      {children}
    </div>
  );
}

function Metric({ metric }: { metric: AdminPageMetric }) {
  const accent = metric.tone === "success"
    ? "bg-success"
    : metric.tone === "warning"
      ? "bg-warning"
      : metric.tone === "danger"
        ? "bg-danger"
        : "bg-primary";
  return (
    <article className="relative overflow-hidden rounded-xl border border-admin-border bg-admin-surface p-4">
      <span className={`absolute inset-y-0 left-0 w-1 ${accent}`} aria-hidden="true" />
      <p className="text-sm font-medium text-admin-muted">{metric.label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-admin-text">{metric.value}</p>
      {metric.detail && <p className="mt-1 text-xs leading-5 text-admin-muted">{metric.detail}</p>}
    </article>
  );
}

export function AdminSection({ title, description, actions, children, className = "" }: { title: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-admin-border bg-admin-surface ${className}`}>
      <header className="flex flex-col gap-3 border-b border-admin-border px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-admin-text">{title}</h2>
          {description && <p className="mt-1 text-sm leading-6 text-admin-muted">{description}</p>}
        </div>
        {actions}
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function DemoDataNotice({ children = "Dados demonstrativos. Alterações feitas nesta tela não são persistidas." }: { children?: ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-lg border border-warning/35 bg-warning/10 px-4 py-3 text-sm leading-6 text-admin-text">
      <span className="font-bold text-warning" aria-hidden="true">i</span>
      <p>{children}</p>
    </div>
  );
}
