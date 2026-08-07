export type MetricTrendIntent =
  | "positive-when-up"
  | "negative-when-up"
  | "neutral";

export interface MetricCardProps {
  label: string;
  value: string;
  comparisonPercentage?: number;
  comparisonText?: string;
  trendIntent?: MetricTrendIntent;
  description?: string;
}

function getTrendStyles(
  comparison: number,
  intent: MetricTrendIntent,
) {
  if (comparison === 0 || intent === "neutral") {
    return "bg-admin-surface-elevated text-admin-muted";
  }

  const isPositive =
    intent === "positive-when-up" ? comparison > 0 : comparison < 0;

  return isPositive
    ? "bg-success/10 text-success"
    : "bg-danger/10 text-danger";
}

export function MetricCard({
  label,
  value,
  comparisonPercentage,
  comparisonText,
  trendIntent = "neutral",
  description,
}: MetricCardProps) {
  const hasComparison =
    comparisonPercentage !== undefined &&
    Number.isFinite(comparisonPercentage);
  const trend = hasComparison
    ? comparisonPercentage > 0
      ? "up"
      : comparisonPercentage < 0
        ? "down"
        : "stable"
    : null;
  const arrow = trend === "up" ? "↑" : trend === "down" ? "↓" : "→";
  const formattedComparison = hasComparison
    ? `${comparisonPercentage > 0 ? "+" : ""}${new Intl.NumberFormat("pt-BR", {
        maximumFractionDigits: 1,
      }).format(comparisonPercentage)}%`
    : null;
  const accessibleComparison = hasComparison
    ? comparisonText ??
      `${formattedComparison} em relação ao período anterior.`
    : "Comparação indisponível para este período.";

  return (
    <article className="relative overflow-hidden rounded-2xl border border-admin-border bg-admin-surface p-5">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-primary" />
      <p className="text-sm font-medium leading-5 text-admin-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-admin-text sm:text-3xl">
        {value}
      </p>
      {description ? (
        <p className="mt-2 text-xs leading-5 text-admin-muted">{description}</p>
      ) : null}
      <div className="mt-4 min-h-7">
        {hasComparison && formattedComparison ? (
          <p
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${getTrendStyles(comparisonPercentage, trendIntent)}`}
            aria-label={accessibleComparison}
          >
            <span aria-hidden="true">{arrow}</span>
            <span>{formattedComparison}</span>
            <span className="font-normal">vs. período anterior</span>
          </p>
        ) : (
          <p className="text-xs text-admin-muted">{accessibleComparison}</p>
        )}
      </div>
    </article>
  );
}
