/**
 * CSV pensado para Excel en español: separador «;», comillas dobles escapadas
 * y marca BOM para que las tildes se vean bien.
 */
export function toCsv(headers: string[], rows: (string | number | null)[][]): string {
  const cell = (v: string | number | null) => {
    const s = v === null ? "" : String(v);
    // Evita que Excel interprete una celda como fórmula.
    const safe = /^[=+\-@]/.test(s) && Number.isNaN(Number(s)) ? `'${s}` : s;
    return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return [headers, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}

export function downloadFile(filename: string, content: string, mime = "text/csv;charset=utf-8"): void {
  const bom = mime.startsWith("text/csv") ? "\ufeff" : "";
  const url = URL.createObjectURL(new Blob([bom + content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
