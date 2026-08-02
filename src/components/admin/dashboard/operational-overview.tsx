import Link from "next/link";

export type OperationalTone =
  | "neutral"
  | "info"
  | "warning"
  | "critical"
  | "success";

export interface OperationalOverviewItem {
  id: string;
  label: string;
  count: number;
  statusText: string;
  description?: string;
  href?: string;
  tone?: OperationalTone;
}

export interface OperationalOverviewProps {
  items: readonly OperationalOverviewItem[];
  title?: string;
  description?: string;
  emptyMessage?: string;
}

const toneStyles: Record<
  OperationalTone,
  { surface: string; dot: string }
> = {
  neutral: { surface: "border-neutral-200 bg-white", dot: "bg-neutral-500" },
  info: { surface: "border-blue-200 bg-blue-50/50", dot: "bg-blue-600" },
  warning: {
    surface: "border-amber-200 bg-amber-50/60",
    dot: "bg-amber-600",
  },
  critical: { surface: "border-red-200 bg-red-50/60", dot: "bg-red-600" },
  success: {
    surface: "border-emerald-200 bg-emerald-50/50",
    dot: "bg-emerald-600",
  },
};

function OperationalCardContent({ item }: { item: OperationalOverviewItem }) {
  const tone = item.tone ?? "neutral";

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold leading-5 text-neutral-800">
          {item.label}
        </p>
        <span
          className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${toneStyles[tone].dot}`}
          aria-hidden="true"
        />
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-neutral-950">
        {new Intl.NumberFormat("pt-BR").format(item.count)}
      </p>
      <p className="mt-2 text-xs font-medium text-neutral-600">
        {item.statusText}
      </p>
      {item.description ? (
        <p className="mt-1 text-xs leading-5 text-neutral-500">
          {item.description}
        </p>
      ) : null}
    </>
  );
}

export function OperationalOverview({
  items,
  title = "Status operacional",
  description = "Situação atual da operação em todas as áreas selecionadas.",
  emptyMessage = "Nenhum indicador operacional disponível.",
}: OperationalOverviewProps) {
  return (
    <section aria-labelledby="operational-overview-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="operational-overview-heading"
            className="text-lg font-bold text-neutral-950"
          >
            {title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-neutral-600">{description}</p>
        </div>
      </div>

      {items.length > 0 ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {items.map((item) => {
            const tone = item.tone ?? "neutral";
            const classes = `block h-full min-h-36 rounded-2xl border p-4 transition-colors ${toneStyles[tone].surface}`;
            const accessibleLabel = `${item.label}: ${new Intl.NumberFormat("pt-BR").format(item.count)}. ${item.statusText}`;

            return (
              <li key={item.id}>
                {item.href ? (
                  <Link
                    href={item.href}
                    className={`${classes} hover:border-neutral-400`}
                    aria-label={accessibleLabel}
                  >
                    <OperationalCardContent item={item} />
                  </Link>
                ) : (
                  <article className={classes} aria-label={accessibleLabel}>
                    <OperationalCardContent item={item} />
                  </article>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-600">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
