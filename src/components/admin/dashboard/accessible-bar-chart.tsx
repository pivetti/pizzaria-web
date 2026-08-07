export type ChartValueFormat = "currency" | "number" | "percent";

export interface BarChartDatum {
  label: string;
  value: number;
  displayValue?: string;
  description?: string;
}

export interface AccessibleBarChartProps {
  title: string;
  data: readonly BarChartDatum[];
  description?: string;
  valueFormat?: ChartValueFormat;
  color?: string;
  emptyMessage?: string;
}

const chartWidth = 720;
const chartHeight = 300;
const padding = { top: 20, right: 16, bottom: 72, left: 58 };

export function formatChartValue(
  value: number,
  format: ChartValueFormat = "number",
) {
  if (format === "currency") {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  }

  if (format === "percent") {
    return `${new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: 1,
    }).format(value)}%`;
  }

  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
  }).format(value);
}

function formatAxisValue(value: number, format: ChartValueFormat) {
  const absoluteValue = Math.abs(value);
  const [scaledValue, suffix] = absoluteValue >= 1_000_000_000
    ? [value / 1_000_000_000, "\u00a0bi"]
    : absoluteValue >= 1_000_000
      ? [value / 1_000_000, "\u00a0mi"]
      : absoluteValue >= 1_000
        ? [value / 1_000, "\u00a0mil"]
        : [value, ""];
  const formatted = `${formatDeterministicDecimal(scaledValue)}${suffix}`;

  if (format === "currency") return `R$\u00a0${formatted}`;
  return format === "percent" ? `${formatted}%` : formatted;
}

function formatDeterministicDecimal(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const rounded = Math.round(safeValue * 10) / 10;
  const normalized = Object.is(rounded, -0) ? 0 : rounded;
  return normalized.toFixed(1).replace(/\.0$/, "").replace(".", ",");
}

function shortenLabel(label: string) {
  return label.length > 12 ? `${label.slice(0, 11)}…` : label;
}

export function AccessibleBarChart({
  title,
  data,
  description,
  valueFormat = "number",
  color = "var(--admin-chart-primary)",
  emptyMessage = "Não há dados para o período selecionado.",
}: AccessibleBarChartProps) {
  const visibleData = data.filter(
    (item) => Number.isFinite(item.value) && item.value >= 0,
  );

  if (visibleData.length === 0) {
    return (
      <section
        className="rounded-2xl border border-admin-border bg-admin-surface p-5"
        aria-label={title}
      >
        <h3 className="text-base font-semibold text-admin-text">
          {title}
        </h3>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-admin-muted">{description}</p>
        ) : null}
        <p className="mt-6 rounded-xl bg-admin-surface-muted p-6 text-center text-sm text-admin-muted">
          {emptyMessage}
        </p>
      </section>
    );
  }

  const plotWidth = chartWidth - padding.left - padding.right;
  const plotHeight = chartHeight - padding.top - padding.bottom;
  const maximum = Math.max(...visibleData.map((item) => item.value), 1);
  const slotWidth = plotWidth / visibleData.length;
  const barWidth = Math.min(slotWidth * 0.62, 56);
  const ticks = [0, 1, 2, 3, 4];

  return (
    <section className="rounded-2xl border border-admin-border bg-admin-surface p-5">
      <div>
        <h3 className="text-base font-semibold text-admin-text">{title}</h3>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-admin-muted">{description}</p>
        ) : null}
      </div>

      <svg
        className="mt-5 h-auto w-full"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label={`${title}. ${description ?? "Gráfico de barras."}`}
      >
        <title>{title}</title>
        <desc>
          {description ?? "Comparação dos valores por categoria."} Os dados também
          estão disponíveis em uma tabela após o gráfico.
        </desc>

        {ticks.map((tick) => {
          const ratio = tick / (ticks.length - 1);
          const y = padding.top + plotHeight * ratio;
          const value = maximum * (1 - ratio);

          return (
            <g key={tick} aria-hidden="true">
              <line
                x1={padding.left}
                x2={chartWidth - padding.right}
                y1={y}
                y2={y}
                stroke="var(--admin-chart-grid)"
                strokeWidth="1"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--admin-chart-tertiary)"
              >
                {formatAxisValue(value, valueFormat)}
              </text>
            </g>
          );
        })}

        {visibleData.map((item, index) => {
          const height = (item.value / maximum) * plotHeight;
          const renderedHeight = Math.max(height, 2);
          const x = padding.left + slotWidth * index + (slotWidth - barWidth) / 2;
          const y = padding.top + plotHeight - renderedHeight;
          const formattedValue =
            item.displayValue ?? formatChartValue(item.value, valueFormat);

          return (
            <g key={`${item.label}-${index}`}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={renderedHeight}
                rx="6"
                fill={color}
              >
                <title>{`${item.label}: ${formattedValue}`}</title>
              </rect>
              <text
                x={x + barWidth / 2}
                y={chartHeight - padding.bottom + 22}
                textAnchor="middle"
                fontSize="11"
                fill="var(--admin-chart-tertiary)"
              >
                <title>{item.label}</title>
                {shortenLabel(item.label)}
              </text>
            </g>
          );
        })}
      </svg>

      <details className="mt-2 border-t border-admin-border pt-2 text-sm">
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
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {visibleData.map((item, index) => (
                <tr key={`${item.label}-row-${index}`}>
                  <th className="px-3 py-2 font-medium text-admin-text" scope="row">
                    {item.label}
                    {item.description ? (
                      <span className="block font-normal text-admin-muted">
                        {item.description}
                      </span>
                    ) : null}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums text-admin-muted">
                    {item.displayValue ?? formatChartValue(item.value, valueFormat)}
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
