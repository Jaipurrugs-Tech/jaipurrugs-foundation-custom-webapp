// The report PDF (@react-pdf/renderer), laid out like the Rural Experiences monthly
// dashboard template: ONE A4 landscape page, numbered sections, brown header bars over
// beige value cells. Lists are capped so it never runs onto a second page; the Excel
// export has everything. Client-only: loaded on demand by ./download.ts. Figures use Geist (registered by registerReportFont) for the ₹ sign;
// headings use the built-in Helvetica Bold.

import type { ReactNode } from "react";
import { Document, Font, Page, StyleSheet, Text, View, type TextProps } from "@react-pdf/renderer";
import { formatInr, type LabelValue } from "@/lib/visits/dashboard";
import type { ImpactReportData } from "./types";
import { formatReportDate } from "./format";

const BROWN = "#76543B";
const BROWN_TEXT = "#66432A";
const TITLE = "#5B3B27";
const CELL = "#F6F3EF";
const BAND = "#F2EEE9";
const INK = "#373737";
const GREY = "#5A5A5A";
const RULE = "#E2D9CF";

const BOLD = "Helvetica-Bold";
const BODY = "Geist";

let registered: string | null = null;

/** Registers the ₹-capable body font once; `src` is a URL in the browser or a file path in Node. */
export function registerReportFont(src: string) {
  if (registered === src) return;
  Font.register({ family: BODY, src });
  Font.registerHyphenationCallback((word) => [word]);
  registered = src;
}

const s = StyleSheet.create({
  page: { paddingTop: 18, paddingBottom: 22, paddingHorizontal: 26, fontFamily: BODY, fontSize: 8, color: INK },
  title: { fontFamily: BOLD, fontSize: 17, color: TITLE, textAlign: "center", letterSpacing: 0.5 },
  subtitle: { fontFamily: BOLD, fontSize: 8.5, color: GREY, textAlign: "center", marginTop: 2, letterSpacing: 0.3 },
  band: { flexDirection: "row", justifyContent: "space-between", backgroundColor: BAND, paddingVertical: 3, paddingHorizontal: 8, marginTop: 6 },
  bandText: { fontFamily: BOLD, fontSize: 7, color: "#464646" },
  bandValue: { fontFamily: BODY, fontSize: 7, color: INK },
  columns: { flexDirection: "row", gap: 16, marginTop: 1 },
  column: { flex: 1 },
  sectionTitle: { fontFamily: BOLD, fontSize: 9, color: BROWN_TEXT, marginTop: 6, marginBottom: 2 },
  headRow: { flexDirection: "row", backgroundColor: BROWN },
  head: { fontFamily: BOLD, fontSize: 6, color: "#FFFFFF", paddingVertical: 2.2, paddingHorizontal: 4, textTransform: "uppercase" },
  cellRow: { flexDirection: "row", backgroundColor: CELL },
  cell: { paddingTop: 2.5, paddingBottom: 2.5, paddingHorizontal: 4 },
  value: { fontFamily: BODY, fontSize: 11, color: INK },
  hint: { fontFamily: BODY, fontSize: 5.5, color: GREY, marginTop: 1 },
  blank: { borderBottomWidth: 0.75, borderBottomColor: INK, height: 11, marginRight: 8 },
  tr: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: RULE },
  td: { fontSize: 6.8, paddingVertical: 1.6, paddingHorizontal: 4 },
  tdLabel: { fontFamily: BOLD, fontSize: 6.5, paddingVertical: 1.8, paddingHorizontal: 4, color: INK },
  line: { fontSize: 6.8, marginTop: 2, lineHeight: 1.3 },
  lineLabel: { fontFamily: BOLD, fontSize: 6.5 },
  muted: { color: GREY },
  keyBox: { position: "absolute", bottom: 22, left: 26, right: 26, borderTopWidth: 0.75, borderTopColor: RULE, paddingTop: 3 },
  keyText: { fontSize: 5.5, color: INK, lineHeight: 1.3 },
  footer: { position: "absolute", bottom: 9, left: 26, right: 26, flexDirection: "row", justifyContent: "space-between", fontSize: 6, color: GREY },
  quote: { borderLeftWidth: 1.5, borderLeftColor: BROWN, paddingLeft: 6, marginTop: 4 },
});

/** Bold text that switches to the body font for "₹" (Helvetica has no rupee glyph). */
function B({ children, style }: { children: string; style?: TextProps["style"] }) {
  const parts = children.split("₹");
  return (
    <Text style={style}>
      {parts.map((part, i) => (
        <Text key={i}>
          {i > 0 ? <Text style={{ fontFamily: BODY }}>₹</Text> : null}
          {part}
        </Text>
      ))}
    </Text>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <View wrap={false}>
      <Text style={s.sectionTitle}>
        {n ? `${String(n).padStart(2, "0")} | ` : ""}
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

type Tile = { label: string; value?: string | null; hint?: string };

/** A row of header cells over value cells; a tile without a value gets a fill-in line. */
function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <View>
      <View style={s.headRow}>
        {tiles.map((t) => (
          <View key={t.label} style={{ flex: 1 }}>
            <B style={s.head}>{t.label}</B>
          </View>
        ))}
      </View>
      <View style={s.cellRow}>
        {tiles.map((t) => (
          <View key={t.label} style={[s.cell, { flex: 1 }]}>
            {t.value == null ? <View style={s.blank} /> : <Text style={s.value}>{t.value}</Text>}
            {t.hint ? <Text style={s.hint}>{t.hint}</Text> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

type Col = { label: string; width: string; align?: "right" };

function Table({ cols, rows }: { cols: Col[]; rows: (string | number)[][] }) {
  return (
    <View>
      <View style={s.headRow}>
        {cols.map((c) => (
          <View key={c.label} style={{ width: c.width }}>
            <B style={[s.head, c.align ? { textAlign: c.align } : {}]}>{c.label}</B>
          </View>
        ))}
      </View>
      {rows.map((row, r) => (
        <View key={r} style={s.tr}>
          {row.map((value, i) => (
            <Text
              key={i}
              style={[i === 0 ? s.tdLabel : s.td, { width: cols[i].width }, cols[i].align ? { textAlign: cols[i].align } : {}]}
            >
              {value}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

/** "Label: a 1 | b 2 | c 3" */
function InfoLine({ label, items }: { label: string; items: string[] }) {
  return (
    <Text style={s.line}>
      <Text style={s.lineLabel}>{label}: </Text>
      {items.length ? items.join("  |  ") : <Text style={s.muted}>none in this period</Text>}
    </Text>
  );
}

/** Rows of the trip list that fit under section 03; the rest are counted, not shown. */
const MAX_TRIP_ROWS = 15;

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

const num = (n: number) => n.toLocaleString("en-IN");
const ratio = (a: number, b: number) => (b > 0 ? a / b : null);

function growth(current: number, previous: number | undefined): string {
  if (previous === undefined) return "—";
  if (previous === 0) return current === 0 ? "0%" : "New";
  const pct = ((current - previous) / previous) * 100;
  return `${pct > 0 ? "+" : ""}${pct.toFixed(pct !== 0 && Math.abs(pct) < 10 ? 1 : 0)}%`;
}

function list(items: LabelValue[], format: (n: number) => string, limit = 6) {
  const shown = items.slice(0, limit).map((i) => `${i.label} ${format(i.value)}`);
  return items.length > limit ? [...shown, `+${items.length - limit} more`] : shown;
}

function periodText(data: ImpactReportData) {
  const { from, to } = data.period;
  if (data.dashboard.months === 1) {
    const [y, m] = from.split("-").map(Number);
    const month = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Number(to.slice(8)) < lastDay ? `${month} (to ${formatReportDate(to)})` : month;
  }
  return `${formatReportDate(from)} – ${formatReportDate(to)}`;
}

function Footer({ data }: { data: ImpactReportData }) {
  return (
    <View fixed style={s.footer}>
      <Text>Jaipur Rugs Foundation · Rural Experiences · {periodText(data)}</Text>
      <Text>Full detail (every trip, review and insight) in the Excel export</Text>
    </View>
  );
}

export function ImpactReportPdf({ data }: { data: ImpactReportData }) {
  const { stats, dashboard: d } = data;
  const { reach, economic, participation } = stats;
  const monthly = d.months === 1;
  const prevLabel = monthly ? "Previous month" : "Previous period";
  const curLabel = monthly ? "Current month" : "This period";
  const revenue = economic.total_income;
  const toArtisans = economic.income_to_artisans;
  const net = revenue - d.operatingExpenses - toArtisans;
  const perVisitor = ratio(revenue, reach.visitors);
  const perVisit = ratio(revenue, reach.visits);
  const conversion = ratio(d.confirmedBookings, d.enquiries);
  const p = d.previous;
  const rating = data.reviewRating;

  const TRIP_COLS: Col[] = [
    { label: "Date", width: "13%" },
    { label: "Program", width: "21%" },
    { label: "Group / contact", width: "22%" },
    { label: "People", width: "9%", align: "right" },
    { label: "Villages", width: "20%" },
    { label: "Invoiced (₹)", width: "15%", align: "right" },
  ];
  const recentTrips = [...data.trips].sort((a, b) => b.date.localeCompare(a.date));
  const shownTrips = recentTrips.slice(0, MAX_TRIP_ROWS);
  const quote = data.reviews.find((r) => r.text.length <= 200) ?? data.reviews[0];

  return (
    <Document author="Jaipur Rugs Foundation" title={`Rural Experiences dashboard ${data.period.from} to ${data.period.to}`}>
      {/* Page 1: the dashboard */}
      <Page size="A4" orientation="landscape" style={s.page}>
        <Text style={s.title}>RURAL EXPERIENCES</Text>
        <Text style={s.subtitle}>{monthly ? "MONTHLY " : ""}BUSINESS PERFORMANCE & IMPACT DASHBOARD</Text>
        <View style={s.band}>
          <Text style={s.bandText}>
            REPORTING {monthly ? "MONTH" : "PERIOD"}: <Text style={s.bandValue}>{periodText(data)}</Text>
            {data.filters.length ? <Text style={s.bandValue}>{`   ·   ${data.filters.join(" · ")}`}</Text> : null}
          </Text>
          <Text style={s.bandText}>
            JRF | PREPARED BY: <Text style={s.bandValue}>{d.preparedBy ?? ""}</Text>
            <Text style={s.bandValue}>{`   ·   ${formatReportDate(data.generatedAt.slice(0, 10))}`}</Text>
          </Text>
        </View>

        <View style={s.columns}>
          <View style={s.column}>
            <Section n={1} title="Overall performance">
              <Tiles
                tiles={[
                  { label: "Total visits", value: num(reach.visits), hint: "Completed trips" },
                  { label: "Total visitors", value: num(reach.visitors), hint: "Headcount" },
                  { label: "Total revenue (₹)", value: formatInr(revenue), hint: "Tax invoices incl. GST, else PIs" },
                  {
                    label: "Net promoter score",
                    value: rating.outOf10 === null ? null : `${rating.outOf10.toFixed(1)} / 10`,
                    hint: rating.rated ? `Review rating, ${rating.rated} reviews` : undefined,
                  },
                ]}
              />
            </Section>

            <Section n={2} title="Visit & visitor segmentation">
              <Table
                cols={[
                  { label: "Visit category", width: "28%" },
                  { label: "No. of visits", width: "15%", align: "right" },
                  { label: "No. of visitors", width: "17%", align: "right" },
                  { label: "Notes / key groups", width: "40%" },
                ]}
                rows={d.segments.map((g) => [g.label, num(g.visits), num(g.visitors), g.notes || "—"])}
              />
              <InfoLine label="Visitor profile" items={list(d.visitorProfile, num)} />
            </Section>

            <Section n={3} title="Business & financial performance">
              <Tiles
                tiles={[
                  { label: "Operating expenses (₹)", value: formatInr(d.operatingExpenses), hint: "Finance → Expenses" },
                  { label: "Net operating contribution (₹)", value: formatInr(net), hint: "Revenue − expenses − artisans" },
                  { label: "Direct artisan / host payments (₹)", value: formatInr(toArtisans), hint: "Amount to artisans on trips" },
                  { label: "Revenue target achievement", value: null },
                ]}
              />
              <InfoLine
                label="Revenue per visitor / per visit"
                items={[perVisitor === null ? "—" : formatInr(perVisitor), perVisit === null ? "—" : formatInr(perVisit)]}
              />
              <InfoLine label="Revenue by category (before GST)" items={list(d.revenueByCategory, formatInr, 5)} />
            </Section>

            <Section n={0} title={`Completed trips (${num(data.trips.length)})`}>
              {shownTrips.length === 0 ? (
                <Text style={[s.line, s.muted]}>No completed trips in this period.</Text>
              ) : (
                <Table
                  cols={TRIP_COLS}
                  rows={shownTrips.map((t) => [
                    formatReportDate(t.date),
                    clip(t.programs, 28),
                    clip([t.contact, t.comingFrom].filter(Boolean).join(", ") || "—", 30),
                    t.headcount === null ? "—" : num(t.headcount),
                    clip(t.villages || "—", 28),
                    t.invoiced ? formatInr(t.invoiced) : "—",
                  ])}
                />
              )}
              {data.trips.length > shownTrips.length ? (
                <Text style={[s.line, s.muted]}>
                  Latest {shownTrips.length} shown; {num(data.trips.length - shownTrips.length)} more in the Excel export.
                </Text>
              ) : null}
            </Section>
          </View>

          <View style={s.column}>
            <Section n={4} title="Growth & operational efficiency">
              <Table
                cols={[
                  { label: "Metric", width: "34%" },
                  { label: prevLabel, width: "22%", align: "right" },
                  { label: curLabel, width: "22%", align: "right" },
                  { label: "Growth (%)", width: "22%", align: "right" },
                ]}
                rows={[
                  ["Visits", p ? num(p.visits) : "—", num(d.current.visits), growth(d.current.visits, p?.visits)],
                  ["Visitors", p ? num(p.visitors) : "—", num(d.current.visitors), growth(d.current.visitors, p?.visitors)],
                  ["Revenue", p ? formatInr(p.revenue) : "—", formatInr(d.current.revenue), growth(d.current.revenue, p?.revenue)],
                  ["New partnerships", p ? num(p.newPartners) : "—", num(d.current.newPartners), growth(d.current.newPartners, p?.newPartners)],
                  ["Artisan engagements", p ? num(p.villageVisits) : "—", num(d.current.villageVisits), growth(d.current.villageVisits, p?.villageVisits)],
                ]}
              />
              <InfoLine
                label="Pipeline"
                items={[
                  `Enquiries ${num(d.enquiries)}`,
                  `Confirmed bookings ${num(d.confirmedBookings)}`,
                  `Conversion rate ${conversion === null ? "—" : `${Math.round(conversion * 100)}%`}`,
                  `Repeat visitors ${num(reach.repeat_guests)}`,
                  `Cancellations ${num(d.cancellations)}`,
                ]}
              />
            </Section>

            <Section n={5} title="Visitor experience & intangible impact">
              <Tiles
                tiles={[
                  {
                    label: "Visitor satisfaction (/5)",
                    value: d.satisfaction.value === null ? null : `${d.satisfaction.value.toFixed(1)} / 5`,
                    hint: d.satisfaction.source === "feedback" ? "Guest feedback forms" : "Review stars (all time)",
                  },
                  { label: "Intangible impact index (/5)", value: null },
                  { label: "Feedback / testimonials recorded", value: num(d.testimonials), hint: "Feedback forms + reviews in period" },
                ]}
              />
              <Text style={s.line}>
                <Text style={s.lineLabel}>Five impact dimensions (score each /5): </Text>
                Guest experience ____ | Artisan connection & recognition ____ | Educational & cultural impact ____ | Partnerships & opportunities ____ | Action & emerging potential ____
              </Text>
              {quote ? (
                <View style={s.quote}>
                  <Text style={[s.line, { marginTop: 0 }]}>“{clip(quote.text, 200)}”</Text>
                  <Text style={s.hint}>
                    {quote.reviewer} · {quote.source}
                    {quote.date ? ` · ${formatReportDate(quote.date)}` : ""}
                  </Text>
                </View>
              ) : null}
            </Section>

            <Section n={6} title="Community impact & highlights">
              <Tiles
                tiles={[
                  { label: "Artisans engaged", value: num(participation.families_engaged), hint: "Artisan families (Villages)" },
                  { label: "Host households", value: num(participation.total_households), hint: `In ${participation.active_villages} villages visited` },
                  { label: "Craft interactions / demos", value: num(d.current.villageVisits), hint: "Village visits on trips" },
                  { label: "Direct host payments (₹)", value: formatInr(toArtisans) },
                ]}
              />
              <Text style={[s.line, { marginTop: 4 }]}>
                <Text style={s.lineLabel}>Key highlight(s): </Text>
                {d.highlights.length ? null : <Text style={s.muted}>No trip insights written in this period (step 5 of a trip).</Text>}
              </Text>
              {d.highlights.slice(0, 2).map((h, i) => (
                <Text key={i} style={[s.line, { marginTop: 1.5 }]}>
                  • {h}
                </Text>
              ))}
            </Section>

            <Section n={7} title={monthly ? "Next month growth outlook" : "Next period growth outlook"}>
              <Tiles
                tiles={[
                  { label: "Visitor target", value: null },
                  { label: "Revenue target (₹)", value: null },
                  { label: "Partnership target", value: null },
                  { label: "Key focus areas", value: null },
                ]}
              />
            </Section>
          </View>
        </View>

        <View style={s.keyBox}>
          <Text style={s.keyText}>
            <Text style={{ fontFamily: BOLD, color: BROWN_TEXT }}>MEASUREMENT KEY  </Text>
            Growth % = (Current − Previous) ÷ Previous × 100  |  Conversion % = Confirmed bookings ÷ Enquiries × 100  |  Revenue/visitor = Revenue ÷
            Visitors  |  Revenue/visit = Revenue ÷ Visits  |  NPS here = average review stars out of 10 (no 0–10 survey yet)  |  Net contribution =
            Revenue − Operating expenses − Artisan payments  |  Artisan engagements = village visits on completed trips  |  Previous = {p ? `${formatReportDate(p.from)} – ${formatReportDate(p.to)}` : "—"}  |  Blank lines = not tracked in the app yet; fill in by hand.
          </Text>
        </View>
        <Footer data={data} />
      </Page>

    </Document>
  );
}
