// Formatting shared by the report's PDF, Excel and on-screen preview.

const indian = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** "Rs 6,78,233" (the PDF's built-in font has no ₹ glyph). */
export function formatRs(value: number | null | undefined): string {
  return value === null || value === undefined ? "—" : `Rs ${indian.format(value)}`;
}

/** "2026-11-24" -> "24 Nov 2026". */
export function formatReportDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "2026-09" -> "Sep 26". */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })} ${String(y).slice(2)}`;
}

/** "jrf-impact-report-2026-01-01-to-2026-12-04" */
export function reportFileBase(from: string, to: string): string {
  return `jrf-impact-report-${from}-to-${to}`;
}
