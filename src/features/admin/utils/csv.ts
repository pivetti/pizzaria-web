export type CsvColumn<T> = {
  header: string;
  value: (row: T) => string | number | boolean | null | undefined;
};

export function downloadCsv<T>(fileName: string, rows: T[], columns: CsvColumn<T>[]) {
  const separator = ";";
  const lines = [
    columns.map((column) => escapeCsv(column.header, separator)).join(separator),
    ...rows.map((row) => columns.map((column) => escapeCsv(column.value(row), separator)).join(separator)),
  ];
  const blob = new Blob(["\uFEFF", lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName.endsWith(".csv") ? fileName : `${fileName}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string | number | boolean | null | undefined, separator: string) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return text.includes(separator) || text.includes("\"") || /[\r\n]/.test(text)
    ? `"${text.replace(/"/g, '""')}"`
    : text;
}
