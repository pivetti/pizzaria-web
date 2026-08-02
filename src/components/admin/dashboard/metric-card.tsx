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
    return "bg-neutral-100 text-neutral-700";
  }

  const isPositive =
    intent === "positive-when-up" ? comparison > 0 : comparison < 0;

  return isPositive
    ? "bg-emerald-50 text-emerald-800"
    : "bg-red-50 text-red-800";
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
    <article className="rounded-2xl border border-neutral-200 bg-white p-5">
      <p className="text-sm font-medium leading-5 text-neutral-600">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
        {value}
      </p>
      {description ? (
        <p className="mt-2 text-xs leading-5 text-neutral-500">{description}</p>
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
          <p className="text-xs text-neutral-500">{accessibleComparison}</p>
        )}
      </div>
    </article>
  );
}
