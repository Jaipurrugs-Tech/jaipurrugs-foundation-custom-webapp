import { describe, expect, it } from "vitest";
import { previousPeriod, wholeMonths } from "./period";

describe("previousPeriod", () => {
  it("compares this month with the whole of last month", () => {
    expect(previousPeriod({ rangeId: "1m", from: "2026-12-01", to: "2026-12-08" })).toEqual({ from: "2026-11-01", to: "2026-11-30" });
  });
  it("compares 12 months with the 12 before", () => {
    expect(previousPeriod({ rangeId: "12m", from: "2026-01-01", to: "2026-12-08" })).toEqual({ from: "2025-01-01", to: "2025-12-31" });
  });
  it("treats a custom whole month as a month", () => {
    expect(wholeMonths({ rangeId: "custom", from: "2026-11-01", to: "2026-11-30" })).toBe(1);
    expect(previousPeriod({ rangeId: "custom", from: "2026-03-01", to: "2026-03-31" })).toEqual({ from: "2026-02-01", to: "2026-02-28" });
  });
  it("uses the same number of days for other custom ranges", () => {
    expect(wholeMonths({ rangeId: "custom", from: "2026-11-10", to: "2026-11-20" })).toBeNull();
    expect(previousPeriod({ rangeId: "custom", from: "2026-11-10", to: "2026-11-20" })).toEqual({ from: "2026-10-30", to: "2026-11-09" });
  });
});
