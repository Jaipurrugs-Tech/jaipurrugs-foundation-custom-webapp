import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { describe, expect, it } from "vitest";
import { buildImpactWorkbook } from "./impact-excel";
import { ImpactReportPdf, registerReportFont } from "./impact-pdf";
import type { ImpactReportData } from "./types";

// Numbers shaped like the live dashboard's (Dec 2025 – Dec 2026), names made up.
const monthly = ["2026-09", "2026-10", "2026-11", "2026-12"];
const data: ImpactReportData = {
  generatedAt: "2026-12-05T06:00:00.000Z",
  dashboard: {
    preparedBy: "team@example.org",
    months: 12,
    segments: [
      { label: "Rural Experience", visits: 9, visitors: 41, notes: "Tourists (6), Individual (3)" },
      { label: "Industrial Visit", visits: 31, visitors: 1102, notes: "Students (24), Buyers (4), Entrepreneurs (3)" },
      { label: "Village / Field Visit", visits: 19, visitors: 685, notes: "Students (12), Designers (4), Architects (3)" },
    ],
    visitorProfile: [
      { label: "Students", value: 1540 },
      { label: "Tourists", value: 96 },
      { label: "Entrepreneurs", value: 72 },
      { label: "Buyers", value: 60 },
      { label: "Designers", value: 40 },
      { label: "Individual", value: 20 },
    ],
    operatingExpenses: 0,
    revenueByCategory: [
      { label: "Students", value: 540000 },
      { label: "Tourists", value: 90000 },
    ],
    current: { from: "2025-12-01", to: "2026-12-05", visits: 57, visitors: 1828, revenue: 678233, newPartners: 2, villageVisits: 64 },
    previous: { from: "2024-12-01", to: "2025-11-30", visits: 0, visitors: 0, revenue: 0, newPartners: 0, villageVisits: 0 },
    enquiries: 64,
    confirmedBookings: 60,
    cancellations: 4,
    satisfaction: { value: 5, source: "reviews" },
    testimonials: 42,
    highlights: [
      "Industrial Visit, HO, Manpura: Students engaged most with the dyeing demonstration. Next time, start at the loom and give more time for questions with the artisans.",
      "Rural Experience, Sadwa, Manpura, Narain Niwas Store: The group spent longer than planned with the weavers in Sadwa and asked to buy directly; a short note on pricing would help the team next time.",
      "Village / Field Visit, Manpura: Third highlight that should not be shown on the one-page PDF.",
    ],
  },
  period: { label: "Last 12 months", from: "2025-12-01", to: "2026-12-05" },
  filters: [],
  stats: {
    operations: { upcoming_visits: 1, upcoming_guests: 1, awaiting_completion: 0, completed_in_range: 57, cancelled_in_range: 4 },
    reach: {
      visits: 57,
      visitors: 1828,
      unique_guests: 52,
      first_time_guests: 47,
      repeat_guests: 5,
      repeat_rate_pct: 9.6,
      by_category: [],
      by_channel: [],
      by_village: [],
      monthly: monthly.map((month, i) => ({ month, visits: [17, 28, 11, 1][i], visitors: [591, 754, 469, 14][i] })),
    },
    economic: {
      total_income: 678233,
      income_to_artisans: 0,
      pct_to_artisans: 0,
      income_per_family: null,
      monthly: monthly.map((month, i) => ({ month, income: [0, 49820, 615413, 13000][i], to_artisans: 0 })),
    },
    participation: { families_engaged: 0, total_households: 0, pct_households: null, women_participants: 0, active_villages: 7 },
    quality: { repeat_rate_pct: 9.6, partners_used: 0, partners_retained: 0, partner_retention_pct: null, avg_rating: null, feedback_count: 0 },
    collaboration: { sectors_engaged: 1, total_partners: 2, by_sector: [{ label: "private", value: 2 }] },
    innovation: { craft_types: 1, regions: 1, partner_types: 0, timeline: [] },
  },
  revenue: {
    streams: {
      rural_experience: { amount: 678233, invoices: 11, visits: 11 },
      jr_sales: { amount: 0, invoices: 0, visits: 0 },
      jr_farms: { amount: 0, invoices: 0, visits: 0 },
    },
    by_category: [],
  },
  byProgram: [
    { label: "Industrial Visit", value: 31 },
    { label: "Village / Field Visit", value: 19 },
    { label: "Rural Experience", value: 9 },
  ],
  byCategory: [
    { label: "Students", value: 34 },
    { label: "Tourists", value: 8 },
    { label: "Entrepreneurs", value: 6 },
  ],
  byChannel: [
    { label: "Direct", value: 3 },
    { label: "Agency", value: 2 },
  ],
  byVillage: [
    { label: "HO", value: 37 },
    { label: "Manpura", value: 22 },
    { label: "Showroom", value: 5 },
  ],
  bySector: [{ label: "Private", value: 2 }],
  reviewRating: { outOf10: 9.9, rated: 130 },
  reviews: [
    {
      source: "TripAdvisor",
      reviewer: "Traveller A",
      rating: 5,
      date: "2026-10-01",
      text: "It was a wonderful experience to meet the weavers and see how every rug carries a piece of their story. The team was warm and thoughtful throughout.",
    },
  ],
  insights: [
    {
      tripId: "t1",
      date: "2026-11-20",
      programs: "Industrial Visit",
      villages: "HO, Manpura",
      text: "Students engaged most with the dyeing demonstration. Next time, start at the loom and give more time for questions with the artisans.",
      photoUrls: [],
      otherFiles: ["feedback-notes.pdf"],
    },
  ],
  trips: Array.from({ length: 30 }, (_, i) => ({
    id: `t${i}`,
    date: `2026-${String(9 + (i % 3)).padStart(2, "0")}-${String(1 + i).padStart(2, "0")}`,
    endDate: null,
    programs: i % 2 ? "Industrial Visit" : "Village / Field Visit",
    status: "completed",
    visitorCategory: "Students",
    bookingChannel: "Direct",
    contact: `Group ${i + 1}`,
    comingFrom: "Hyderabad",
    headcount: 30 + i,
    villages: "HO, Manpura",
    facilitators: "Facilitator",
    partner: null,
    invoiced: i % 3 ? 0 : 13000 + i * 100,
    toArtisans: null,
    insights: null,
  })),
};

registerReportFont(`${process.cwd()}/public/fonts/Geist-Regular.ttf`);

describe("Impact report", () => {
  it("builds the PDF", async () => {
    const pdf = await renderToBuffer(createElement(ImpactReportPdf, { data }) as Parameters<typeof renderToBuffer>[0]);
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    // Always one page, however many trips the period has.
    expect(pdf.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(1);
    if (process.env.REPORT_OUT) writeFileSync(`${process.env.REPORT_OUT}/impact.pdf`, pdf);
  }, 30_000);

  it("builds the Excel workbook with every sheet", async () => {
    const wb = await buildImpactWorkbook(data);
    expect(wb.worksheets.map((w) => w.name)).toEqual([
      "Dashboard",
      "Summary",
      "Monthly",
      "Breakdowns",
      "Income by source",
      "Trips",
      "Reviews",
      "Insights",
    ]);
    expect(wb.getWorksheet("Trips")!.rowCount).toBe(31);
    if (process.env.REPORT_OUT) await wb.xlsx.writeFile(`${process.env.REPORT_OUT}/impact.xlsx`);
  });
});
