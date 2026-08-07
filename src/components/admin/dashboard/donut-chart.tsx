import {
  formatChartValue,
  type ChartValueFormat,
} from "./accessible-bar-chart";

export interface DonutChartDatum {
  label: string;
  value: number;
  displayValue?: string;
  color?: string;
}

export interface DonutChartProps {
  title: string;
  data: readonly DonutChartDatum[];
  description?: string;
  valueFormat?: ChartValueFormat;
  centerLabel?: string;
  emptyMessage?: string;
}

const palette = [
  "var(--admin-chart-primary)",
  "var(--admin-chart-secondary)",
  "var(--admin-chart-tertiary)",
  "var(--admin-text)",
  "var(--admin-border)",
  "var(--admin-surface-elevated)",
];

export function DonutChart({
  title,
  data,
  description,
  valueFormat = "number",
  centerLabel = "Total",
  emptyMessage = "Não há dados para o período selecionado.",
}: DonutChartProps) {
  const visibleData = data.filter(
    (item) => Number.isFinite(item.value) && item.value > 0,
  );
  const total = visibleData.reduce((sum, item) => sum + item.value, 0);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;

  if (visibleData.length === 0 || total <= 0) {
    return (
      <section className="rounded-2xl border border-admin-border bg-admin-surface p-5">
        <h3 className="text-base font-semibold text-admin-text">{title}</h3>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-admin-muted">{description}</p>
        ) : null}
        <p className="mt-6 rounded-xl bg-admin-surface-muted p-6 text-center text-sm text-admin-muted">
          {emptyMessage}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-admin-border bg-admin-surface p-5">
      <h3 className="text-base font-semibold text-admin-text">{title}</h3>
      {description ? (
        <p className="mt-1 text-sm leading-6 text-admin-muted">{description}</p>
      ) : null}

      <div className="mt-5 grid items-center gap-5 sm:grid-cols-[minmax(0,220px)_1fr]">
        <svg
          className="mx-auto h-auto w-full max-w-[220px]"
          viewBox="0 0 200 200"
          role="img"
          aria-label={`${title}. ${description ?? "Distribuição proporcional."}`}
        >
          <title>{title}</title>
          <desc>
            {description ?? "Distribuição proporcional dos valores."} Os dados
            também estão disponíveis em uma tabela após o gráfico.
          </desc>
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="var(--admin-chart-track)"
            strokeWidth="24"
          />
          {visibleData.map((item, index) => {
            const segmentLength = (item.value / total) * circumference;
            const offset = visibleData
              .slice(0, index)
              .reduce(
                (sum, previousItem) =>
                  sum + (previousItem.value / total) * circumference,
                0,
              );
            const percentage = (item.value / total) * 100;

            return (
              <circle
                key={`${item.label}-${index}`}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={item.color ?? palette[index % palette.length]}
                strokeWidth="24"
                strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                transform="rotate(-90 100 100)"
              >
                <title>{`${item.label}: ${item.displayValue ?? formatChartValue(item.value, valueFormat)} (${formatChartValue(percentage, "percent")})`}</title>
              </circle>
            );
          })}
          <text
            x="100"
            y="94"
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="var(--admin-chart-tertiary)"
          >
            {centerLabel}
          </text>
          <text
            x="100"
            y="114"
            textAnchor="middle"
            fontSize="16"
            fontWeight="700"
            fill="var(--admin-text)"
          >
            {formatChartValue(total, valueFormat)}
          </text>
        </svg>

        <ul className="space-y-3" aria-label={`Legenda de ${title}`}>
          {visibleData.map((item, index) => {
            const percentage = (item.value / total) * 100;

            return (
              <li
                key={`${item.label}-legend-${index}`}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-2 text-sm"
              >
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: item.color ?? palette[index % palette.length] }}
                  aria-hidden="true"
                />
                <span className="text-admin-muted">{item.label}</span>
                <span className="text-right font-semibold tabular-nums text-admin-text">
                  {formatChartValue(percentage, "percent")}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <details className="mt-3 border-t border-admin-border pt-2 text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium text-admin-muted hover:text-admin-text">
          Ver dados em formato de tabela
        </summary>
        <div className="overflow-x-auto rounded-xl border border-admin-border">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Dados do gráfico {title}</caption>
            <thead className="bg-admin-surface-muted text-xs uppercase tracking-wide text-admin-muted">
              <tr>
                <th className="px-3 py-2 font-semibold" scope="col">
                  Categoria
                </th>
                <th className="px-3 py-2 text-right font-semibold" scope="col">
                  Valor
                </th>
                <th className="px-3 py-2 text-right font-semibold" scope="col">
                  Participação
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {visibleData.map((item, index) => (
                <tr key={`${item.label}-row-${index}`}>
                  <th className="px-3 py-2 font-medium text-admin-text" scope="row">
                    {item.label}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums text-admin-muted">
                    {item.displayValue ?? formatChartValue(item.value, valueFormat)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-admin-muted">
                    {formatChartValue((item.value / total) * 100, "percent")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
