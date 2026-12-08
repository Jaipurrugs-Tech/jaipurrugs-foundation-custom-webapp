// The Impact report as an Excel workbook (exceljs), one sheet per section, for anyone
// who wants to work with the numbers. Client-only: loaded on demand by ./download.ts.

import type { Workbook, Worksheet } from "exceljs";
import type { LabelValue } from "@/lib/visits/dashboard";
import type { ImpactReportData } from "./types";
import { formatReportDate, monthLabel } from "./format";

const PINK = "FF76543B";
const PINK_LIGHT = "FFF6F3EF";
const WHITE = "FFFFFFFF";
const INR = '"₹"#,##,##0';

function styleHeader(sheet: Worksheet, rowNumber: number) {
  const row = sheet.getRow(rowNumber);
  row.font = { bold: true, color: { argb: WHITE } };
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PINK } };
  row.alignment = { vertical: "middle" };
  sheet.views = [{ state: "frozen", ySplit: rowNumber }];
}

function addTable(sheet: Worksheet, headers: string[], rows: (string | number | null)[][], widths: number[], inrCols: number[] = []) {
  sheet.addRow(headers);
  styleHeader(sheet, sheet.rowCount);
  for (const r of rows) sheet.addRow(r.map((v) => (v === null ? "" : v)));
  widths.forEach((w, i) => (sheet.getColumn(i + 1).width = w));
  for (const c of inrCols) sheet.getColumn(c).numFmt = INR;
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
}

function addBreakdown(sheet: Worksheet, title: string, items: LabelValue[], valueLabel: string) {
  const start = sheet.rowCount + (sheet.rowCount ? 2 : 1);
  sheet.getCell(start, 1).value = title;
  sheet.getCell(start, 1).font = { bold: true, size: 12 };
  sheet.getRow(start + 1).values = [title.replace(/^.* by /, "").replace(/^./, (c) => c.toUpperCase()), valueLabel];
  sheet.getRow(start + 1).font = { bold: true, color: { argb: "FF66432A" } };
  sheet.getRow(start + 1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: PINK_LIGHT } };
  items.forEach((item, i) => (sheet.getRow(start + 2 + i).values = [item.label, item.value]));
}

const growthPct = (cur: number, prev: number | undefined) =>
  prev === undefined || prev === 0 ? null : Math.round(((cur - prev) / prev) * 1000) / 10;

/** Page 1 of the PDF as a sheet: the seven numbered sections, top to bottom. */
function addDashboardSheet(wb: Workbook, data: ImpactReportData) {
  const d = data.dashboard;
  const { reach, economic, participation } = data.stats;
  const sheet = wb.addWorksheet("Dashboard");
  [34, 20, 20, 20, 44].forEach((w, i) => (sheet.getColumn(i + 1).width = w));
  const title = sheet.addRow(["RURAL EXPERIENCES"]);
  title.font = { bold: true, size: 16, color: { argb: "FF5B3B27" } };
  sheet.addRow([`${d.months === 1 ? "MONTHLY " : ""}BUSINESS PERFORMANCE & IMPACT DASHBOARD`]).font = { bold: true, color: { argb: "FF5A5A5A" } };
  sheet.addRow([`Reporting period: ${formatReportDate(data.period.from)} – ${formatReportDate(data.period.to)}`, "", "", "", `Prepared by: ${d.preparedBy ?? ""}`]);
  if (data.filters.length) sheet.addRow([`Filters: ${data.filters.join(" · ")}`]);

  const section = (label: string) => {
    sheet.addRow([]);
    sheet.addRow([label]).font = { bold: true, size: 12, color: { argb: "FF66432A" } };
  };
  const head = (cells: string[]) => {
    const row = sheet.addRow(cells);
    row.font = { bold: true, color: { argb: WHITE } };
    row.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PINK } }));
  };
  const values = (cells: (string | number | null)[], inr: number[] = []) => {
    const row = sheet.addRow(cells.map((v) => (v === null ? "" : v)));
    row.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PINK_LIGHT } }));
    for (const i of inr) row.getCell(i).numFmt = INR;
  };
  const net = economic.total_income - d.operatingExpenses - economic.income_to_artisans;
  const p = d.previous;

  section("01 | OVERALL PERFORMANCE");
  head(["Total visits", "Total visitors", "Total revenue (₹)", "NPS (review rating /10)"]);
  values([reach.visits, reach.visitors, economic.total_income, data.reviewRating.outOf10], [3]);

  section("02 | VISIT & VISITOR SEGMENTATION");
  head(["Visit category", "No. of visits", "No. of visitors", "", "Notes / key groups"]);
  for (const g of d.segments) values([g.label, g.visits, g.visitors, null, g.notes]);
  sheet.addRow([`Visitor profile: ${d.visitorProfile.map((v) => `${v.label} ${v.value}`).join(" | ")}`]);

  section("03 | BUSINESS & FINANCIAL PERFORMANCE");
  head(["Operating expenses (₹)", "Net operating contribution (₹)", "Direct artisan / host payments (₹)", "Revenue target achievement"]);
  values([d.operatingExpenses, net, economic.income_to_artisans, null], [1, 2, 3]);
  values(["Revenue per visitor (₹)", reach.visitors ? Math.round(economic.total_income / reach.visitors) : null], [2]);
  values(["Revenue per visit (₹)", reach.visits ? Math.round(economic.total_income / reach.visits) : null], [2]);
  for (const r of d.revenueByCategory) values([`Revenue: ${r.label} (before GST)`, r.value], [2]);

  section("04 | GROWTH & OPERATIONAL EFFICIENCY");
  head(["Metric", d.months === 1 ? "Previous month" : "Previous period", d.months === 1 ? "Current month" : "This period", "Growth (%)"]);
  const growthRows: [string, keyof typeof d.current, boolean][] = [
    ["Visits", "visits", false],
    ["Visitors", "visitors", false],
    ["Revenue", "revenue", true],
    ["New partnerships", "newPartners", false],
    ["Artisan engagements (village visits)", "villageVisits", false],
  ];
  for (const [label, key, money] of growthRows) {
    const cur = d.current[key] as number;
    const prev = p ? (p[key] as number) : undefined;
    values([label, prev ?? null, cur, growthPct(cur, prev)], money ? [2, 3] : []);
  }
  values(["Enquiries", d.enquiries]);
  values(["Confirmed bookings", d.confirmedBookings]);
  values(["Conversion rate (%)", d.enquiries ? Math.round((d.confirmedBookings / d.enquiries) * 100) : null]);
  values(["Repeat visitors", reach.repeat_guests]);
  values(["Cancellations", d.cancellations]);

  section("05 | VISITOR EXPERIENCE & INTANGIBLE IMPACT");
  head(["Visitor satisfaction (/5)", "Intangible impact index (/5)", "Feedback / testimonials recorded"]);
  values([d.satisfaction.value, null, d.testimonials]);

  section("06 | COMMUNITY IMPACT & HIGHLIGHTS");
  head(["Artisans engaged", "Host households", "Craft interactions / demos", "Direct host payments (₹)"]);
  values([participation.families_engaged, participation.total_households, d.current.villageVisits, economic.income_to_artisans], [4]);
  for (const h of d.highlights) sheet.addRow([`• ${h}`]);

  section("07 | NEXT PERIOD GROWTH OUTLOOK");
  head(["Visitor target", "Revenue target (₹)", "Partnership target", "Key focus areas"]);
  values([null, null, null, null]);
  sheet.addRow([]);
  sheet.addRow(["Blank cells are not tracked in the app yet. NPS here is the average review rating out of 10."]).font = { italic: true, color: { argb: "FF5A5A5A" } };
}

export async function buildImpactWorkbook(data: ImpactReportData): Promise<Workbook> {
  const { Workbook } = await import("exceljs");
  const wb = new Workbook();
  wb.creator = "Jaipur Rugs Foundation";
  wb.created = new Date(data.generatedAt);
  const { reach, economic, participation, collaboration } = data.stats;
  addDashboardSheet(wb, data);

  // Summary
  const summary = wb.addWorksheet("Summary");
  summary.getColumn(1).width = 34;
  summary.getColumn(2).width = 22;
  summary.getColumn(3).width = 40;
  summary.addRow(["Jaipur Rugs Foundation · Rural Experience Impact Report"]).font = { bold: true, size: 14 };
  summary.addRow([`Period: ${formatReportDate(data.period.from)} – ${formatReportDate(data.period.to)} (${data.period.label})`]);
  summary.addRow([`Filters: ${data.filters.length ? data.filters.join(" · ") : "None (everything)"}`]);
  summary.addRow([`Prepared: ${formatReportDate(data.generatedAt.slice(0, 10))}. Counts completed trips only.`]);
  summary.addRow([]);
  summary.addRow(["Measure", "Value", "Note"]);
  styleHeader(summary, summary.rowCount);
  summary.views = [];
  const kpis: [string, number | string | null, string, boolean?][] = [
    ["Trips completed", reach.visits, ""],
    ["Visitors", reach.visitors, "Headcount"],
    ["Named guests", reach.unique_guests, ""],
    ["Repeat guests", reach.repeat_guests, reach.repeat_rate_pct === null ? "" : `${reach.repeat_rate_pct}% repeat rate`],
    ["Total income", economic.total_income, "Tax invoices incl. GST, else proforma invoices", true],
    ["To artisan families", economic.income_to_artisans, economic.pct_to_artisans === null ? "" : `${economic.pct_to_artisans}% of income`, true],
    ["Income per family", economic.income_per_family, "", true],
    ["Villages active", participation.active_villages, ""],
    ["Artisan families engaged", participation.families_engaged, participation.pct_households === null ? "" : `${participation.pct_households}% of ${participation.total_households} households`],
    ["Women participants", participation.women_participants, ""],
    ["Partners", collaboration.total_partners, `${collaboration.sectors_engaged} sectors`],
    ["Review rating (out of 10)", data.reviewRating.outOf10, `Average of ${data.reviewRating.rated} Airbnb & TripAdvisor reviews, all time`],
  ];
  for (const [label, value, note, money] of kpis) {
    const row = summary.addRow([label, value ?? "—", note]);
    if (money) row.getCell(2).numFmt = INR;
  }

  // Monthly
  const monthly = wb.addWorksheet("Monthly");
  const months = [...new Set([...reach.monthly.map((m) => m.month), ...economic.monthly.map((m) => m.month)])].sort();
  addTable(
    monthly,
    ["Month", "Trips", "Visitors", "Income", "To artisan families"],
    months.map((month) => {
      const r = reach.monthly.find((m) => m.month === month);
      const e = economic.monthly.find((m) => m.month === month);
      return [monthLabel(month), r?.visits ?? 0, r?.visitors ?? 0, e?.income ?? 0, e?.to_artisans ?? 0];
    }),
    [12, 10, 12, 16, 20],
    [4, 5],
  );

  // Breakdowns
  const breakdowns = wb.addWorksheet("Breakdowns");
  breakdowns.getColumn(1).width = 34;
  breakdowns.getColumn(2).width = 14;
  addBreakdown(breakdowns, "Trips by program", data.byProgram, "Trips");
  addBreakdown(breakdowns, "Trips by visitor category", data.byCategory, "Trips");
  addBreakdown(breakdowns, "Trips by booking channel", data.byChannel, "Trips");
  addBreakdown(breakdowns, "Trips by village", data.byVillage, "Trips");
  addBreakdown(breakdowns, "Partners by sector", data.bySector, "Partners");

  // Income by source
  if (data.revenue) {
    const income = wb.addWorksheet("Income by source");
    const st = data.revenue.streams;
    addTable(
      income,
      ["Source", "Invoices", "Trips", "Amount (before GST)"],
      [
        ["Rural Experience", st.rural_experience.invoices, st.rural_experience.visits, st.rural_experience.amount],
        ["Jaipur Rugs sales", st.jr_sales.invoices, st.jr_sales.visits, st.jr_sales.amount],
        ["JR Farms sales", st.jr_farms.invoices, st.jr_farms.visits, st.jr_farms.amount],
      ],
      [22, 10, 10, 20],
      [4],
    );
  }

  // Trips
  const trips = wb.addWorksheet("Trips");
  addTable(
    trips,
    ["Date", "End date", "Program", "Visitor category", "Booking channel", "Contact", "Coming from", "People", "Villages", "Facilitators", "Partner", "Invoiced (incl. GST)", "To artisans", "Insights"],
    data.trips.map((t) => [
      t.date,
      t.endDate,
      t.programs,
      t.visitorCategory,
      t.bookingChannel,
      t.contact,
      t.comingFrom,
      t.headcount,
      t.villages,
      t.facilitators,
      t.partner,
      t.invoiced || null,
      t.toArtisans,
      t.insights,
    ]),
    [12, 12, 24, 18, 16, 24, 16, 8, 28, 24, 20, 18, 14, 60],
    [12, 13],
  );
  trips.getColumn(14).alignment = { wrapText: true, vertical: "top" };

  // Reviews
  const reviews = wb.addWorksheet("Reviews");
  addTable(
    reviews,
    ["Date", "Source", "Reviewer", "Rating (of 5)", "Review"],
    data.reviews.map((r) => [r.date, r.source, r.reviewer, r.rating, r.text]),
    [12, 14, 22, 12, 90],
  );
  reviews.getColumn(5).alignment = { wrapText: true, vertical: "top" };

  // Insights
  const insights = wb.addWorksheet("Insights");
  addTable(
    insights,
    ["Date", "Program", "Villages", "Insights", "Attachments"],
    data.insights.map((i) => [i.date, i.programs, i.villages, i.text, i.photoUrls.length + i.otherFiles.length]),
    [12, 24, 26, 90, 12],
  );
  insights.getColumn(4).alignment = { wrapText: true, vertical: "top" };

  return wb;
}
