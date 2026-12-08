// The period a report compares against: the one just before the chosen period.

import { DASHBOARD_RANGES, type DashboardFilters } from "@/lib/visits/dashboard";
import { shiftMonth } from "@/lib/visits/time";

const DAY = 86_400_000;

function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

function lastDayOfMonth(month: string): string {
  return addDays(`${shiftMonth(month, 1)}-01`, -1);
}

/** Calendar months the period spans when it is whole months (1st to month end, or a preset), else null. */
export function wholeMonths(filters: Pick<DashboardFilters, "rangeId" | "from" | "to">): number | null {
  const preset = DASHBOARD_RANGES.find((r) => r.id === filters.rangeId);
  if (preset) return preset.months;
  if (!filters.from.endsWith("-01") || filters.to !== lastDayOfMonth(filters.to.slice(0, 7))) return null;
  const [fy, fm] = filters.from.split("-").map(Number);
  const [ty, tm] = filters.to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm) + 1;
}

/**
 * The previous period: the same number of calendar months before (for presets and whole-month
 * ranges, so "This month" compares with all of last month), else the same number of days before.
 */
export function previousPeriod(filters: Pick<DashboardFilters, "rangeId" | "from" | "to">): { from: string; to: string } {
  const to = addDays(filters.from, -1);
  const months = wholeMonths(filters);
  if (months !== null) return { from: `${shiftMonth(filters.from.slice(0, 7), -months)}-01`, to };
  const days = (Date.parse(`${filters.to}T00:00:00Z`) - Date.parse(`${filters.from}T00:00:00Z`)) / DAY;
  return { from: addDays(to, -days), to };
}
