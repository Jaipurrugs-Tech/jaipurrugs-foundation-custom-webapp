// The Impact report as an A4 PDF (@react-pdf/renderer). Client-only: loaded on demand by
// ./download.ts. Uses the built-in Helvetica, which has no ₹ glyph (amounts read "Rs"),
// and Jaipur Rugs' brand colours (Jaipur Pink scale, black and neutral grey).

import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { LabelValue } from "@/lib/visits/dashboard";
import type { ImpactReportData } from "./types";
import { formatReportDate, formatRs, monthLabel } from "./format";

const PINK = "#c29c96";
const PINK_LIGHT = "#f6e3e9";
const INK = "#181515";
const GREY = "#606060";
const RULE = "#e4d0c4";

const s = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 54, paddingHorizontal: 40, fontFamily: "Helvetica", fontSize: 9.5, color: INK },
  cover: { padding: 0, fontFamily: "Helvetica", color: INK },
  coverBand: { backgroundColor: "#423331", height: 300, paddingHorizontal: 48, paddingTop: 64, justifyContent: "space-between", paddingBottom: 36 },
  wordmark: { color: "#ffffff", fontFamily: "Helvetica-Bold", fontSize: 13, letterSpacing: 4 },
  coverTitle: { color: "#ffffff", fontFamily: "Helvetica-Bold", fontSize: 30, lineHeight: 1.2 },
  coverSub: { color: PINK_LIGHT, fontSize: 13, marginTop: 8 },
  coverBody: { paddingHorizontal: 48, paddingTop: 36, gap: 14 },
  coverLabel: { fontSize: 8, color: GREY, letterSpacing: 1.5, textTransform: "uppercase" },
  coverValue: { fontSize: 14, fontFamily: "Helvetica-Bold", marginTop: 3 },
  coverAccent: { height: 6, backgroundColor: PINK },
  header: { position: "absolute", top: 18, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: GREY },
  footer: { position: "absolute", bottom: 22, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: GREY, borderTopWidth: 0.5, borderTopColor: RULE, paddingTop: 6 },
  h1: { fontFamily: "Helvetica-Bold", fontSize: 16, marginBottom: 4 },
  h1Rule: { width: 36, height: 3, backgroundColor: PINK, marginBottom: 14 },
  h2: { fontFamily: "Helvetica-Bold", fontSize: 10.5, marginTop: 14, marginBottom: 6 },
  muted: { color: GREY },
  small: { fontSize: 8 },
  row: { flexDirection: "row" },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  kpi: { width: "32%", borderWidth: 0.75, borderColor: RULE, borderRadius: 6, padding: 10, backgroundColor: "#fdf9f8" },
  kpiLabel: { fontSize: 7.5, color: GREY, letterSpacing: 1, textTransform: "uppercase" },
  kpiValue: { fontFamily: "Helvetica-Bold", fontSize: 18, marginTop: 4 },
  kpiHint: { fontSize: 7.5, color: GREY, marginTop: 2 },
  barRow: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  barLabel: { width: "34%", fontSize: 8.5, paddingRight: 6 },
  barTrack: { flex: 1, height: 9, backgroundColor: "#f3ece9", borderRadius: 2 },
  barFill: { height: 9, backgroundColor: PINK, borderRadius: 2 },
  barValue: { width: 54, fontSize: 8.5, textAlign: "right" },
  cols: { flexDirection: "row", gap: 18 },
  col: { flex: 1 },
  table: { borderTopWidth: 0.75, borderTopColor: INK },
  th: { flexDirection: "row", borderBottomWidth: 0.75, borderBottomColor: INK, paddingVertical: 4 },
  tr: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: RULE, paddingVertical: 3.5 },
  thText: { fontFamily: "Helvetica-Bold", fontSize: 7.5, color: GREY, textTransform: "uppercase" },
  td: { fontSize: 8, paddingRight: 4 },
  quote: { borderLeftWidth: 2, borderLeftColor: PINK, paddingLeft: 10, marginBottom: 12 },
  quoteText: { fontFamily: "Helvetica-Oblique", fontSize: 9.5, lineHeight: 1.45 },
  insight: { marginBottom: 16, paddingBottom: 12, borderBottomWidth: 0.5, borderBottomColor: RULE },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  photo: { width: 120, height: 90, objectFit: "cover", borderRadius: 3 },
  note: { fontSize: 8, color: GREY, marginTop: 6 },
  body: { fontSize: 9.5, lineHeight: 1.4 },
});

function Chrome({ data }: { data: ImpactReportData }) {
  return (
    <>
      <View fixed style={s.header}>
        <Text>JAIPUR RUGS FOUNDATION</Text>
        <Text>Impact report · {formatReportDate(data.period.from)} – {formatReportDate(data.period.to)}</Text>
      </View>
      <View fixed style={s.footer}>
        <Text>Rural Experience · Impact report</Text>
        <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
      </View>
    </>
  );
}

function Heading({ children, spaced = false }: { children: string; spaced?: boolean }) {
  return (
    <View style={spaced ? { marginTop: 22 } : {}} wrap={false}>
      <Text style={s.h1}>{children}</Text>
      <View style={s.h1Rule} />
    </View>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={s.kpi}>
      <Text style={s.kpiLabel}>{label}</Text>
      <Text style={s.kpiValue}>{value}</Text>
      {hint ? <Text style={s.kpiHint}>{hint}</Text> : null}
    </View>
  );
}

function Bars({ items, format = (n) => n.toLocaleString("en-IN"), limit = 8 }: { items: LabelValue[]; format?: (n: number) => string; limit?: number }) {
  const shown = items.slice(0, limit);
  if (shown.length === 0) return <Text style={s.note}>No data in this period.</Text>;
  const max = Math.max(...shown.map((i) => i.value), 1);
  return (
    <View>
      {shown.map((item) => (
        <View key={item.label} style={s.barRow} wrap={false}>
          <Text style={s.barLabel}>{item.label}</Text>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${Math.max(2, (item.value / max) * 100)}%` }]} />
          </View>
          <Text style={s.barValue}>{format(item.value)}</Text>
        </View>
      ))}
      {items.length > limit ? <Text style={s.note}>+ {items.length - limit} more (see the Excel export)</Text> : null}
    </View>
  );
}

/** Vertical monthly bars with month labels underneath. */
function MonthlyColumns({ items, format }: { items: { month: string; value: number }[]; format: (n: number) => string }) {
  if (items.length === 0) return <Text style={s.note}>No data in this period.</Text>;
  const max = Math.max(...items.map((i) => i.value), 1);
  const height = 90;
  return (
    <View wrap={false}>
      <View style={{ flexDirection: "row", alignItems: "flex-end", height: height + 14, gap: 3, borderBottomWidth: 0.75, borderBottomColor: INK }}>
        {items.map((item) => (
          <View key={item.month} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end" }}>
            {item.value > 0 ? <Text style={{ fontSize: 6.5, color: GREY, marginBottom: 2 }}>{format(item.value)}</Text> : null}
            <View style={{ width: "70%", height: Math.max(item.value > 0 ? 2 : 0, (item.value / max) * height), backgroundColor: PINK, borderTopLeftRadius: 2, borderTopRightRadius: 2 }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 3, marginTop: 3 }}>
        {items.map((item) => (
          <Text key={item.month} style={{ flex: 1, fontSize: 6.5, color: GREY, textAlign: "center" }}>
            {monthLabel(item.month)}
          </Text>
        ))}
      </View>
    </View>
  );
}

function compact(n: number) {
  if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(1)}Cr`;
  if (n >= 100_000) return `${(n / 100_000).toFixed(1)}L`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return String(Math.round(n));
}

export function ImpactReportPdf({ data }: { data: ImpactReportData }) {
  const { stats, revenue } = data;
  const { reach, economic, participation, collaboration } = stats;
  const pct = economic.pct_to_artisans;
  const TRIP_COLS = [
    { key: "date", label: "Date", width: "12%" },
    { key: "programs", label: "Program", width: "17%" },
    { key: "category", label: "Visitors", width: "13%" },
    { key: "contact", label: "Group / contact", width: "19%" },
    { key: "headcount", label: "People", width: "7%" },
    { key: "villages", label: "Villages", width: "18%" },
    { key: "invoiced", label: "Invoiced", width: "14%" },
  ] as const;

  return (
    <Document author="Jaipur Rugs Foundation" title={`Impact report ${data.period.from} to ${data.period.to}`}>
      {/* Cover */}
      <Page size="A4" style={s.cover}>
        <View style={s.coverBand}>
          <Text style={s.wordmark}>JAIPUR RUGS FOUNDATION</Text>
          <View>
            <Text style={s.coverTitle}>Rural Experience{"\n"}Impact Report</Text>
            <Text style={s.coverSub}>
              {formatReportDate(data.period.from)} – {formatReportDate(data.period.to)}
            </Text>
          </View>
        </View>
        <View style={s.coverAccent} />
        <View style={s.coverBody}>
          <View>
            <Text style={s.coverLabel}>Period</Text>
            <Text style={s.coverValue}>{data.period.label}</Text>
          </View>
          <View>
            <Text style={s.coverLabel}>Filters</Text>
            <Text style={s.coverValue}>{data.filters.length ? data.filters.join(" · ") : "All programs, visitors, channels and locations"}</Text>
          </View>
          <View>
            <Text style={s.coverLabel}>Prepared</Text>
            <Text style={s.coverValue}>{formatReportDate(data.generatedAt.slice(0, 10))}</Text>
          </View>
          <Text style={[s.muted, { marginTop: 18, lineHeight: 1.5, maxWidth: 420 }]}>
            Connecting rural India to the world through the art of rug making. This report covers completed trips in the
            period: who came, what it brought to artisan families, and what guests and the team took away.
          </Text>
        </View>
      </Page>

      {/* Summary + reach */}
      <Page size="A4" style={s.page}>
        <Chrome data={data} />
        <Heading>At a glance</Heading>
        <View style={s.kpiGrid}>
          <Kpi label="Trips completed" value={reach.visits.toLocaleString("en-IN")} />
          <Kpi label="Visitors" value={reach.visitors.toLocaleString("en-IN")} hint={reach.unique_guests ? `${reach.unique_guests} named guests` : undefined} />
          <Kpi label="Villages active" value={String(participation.active_villages)} />
          <Kpi label="Total income" value={formatRs(economic.total_income)} hint="Tax invoices incl. GST, else PIs" />
          <Kpi label="To artisan families" value={formatRs(economic.income_to_artisans)} hint={pct === null ? undefined : `${pct}% of income`} />
          <Kpi
            label="Review rating"
            value={data.reviewRating.outOf10 === null ? "—" : `${data.reviewRating.outOf10.toFixed(1)} / 10`}
            hint={data.reviewRating.rated ? `Avg of ${data.reviewRating.rated} reviews (all time)` : undefined}
          />
        </View>

        <Text style={s.h2}>Visitors per month</Text>
        <MonthlyColumns format={compact} items={reach.monthly.map((m) => ({ month: m.month, value: m.visitors }))} />

        <View style={s.cols}>
          <View style={s.col}>
            <Text style={s.h2}>Trips by program</Text>
            <Bars items={data.byProgram} />
            <Text style={s.h2}>Trips by booking channel</Text>
            <Bars items={data.byChannel} />
          </View>
          <View style={s.col}>
            <Text style={s.h2}>Trips by visitor category</Text>
            <Bars items={data.byCategory} />
            <Text style={s.h2}>Trips by village</Text>
            <Bars items={data.byVillage} />
          </View>
        </View>
      </Page>

      {/* Economic value + participation */}
      <Page size="A4" style={s.page}>
        <Chrome data={data} />
        <Heading>Economic value</Heading>
        <Text style={s.h2}>Income per month</Text>
        <MonthlyColumns format={compact} items={economic.monthly.map((m) => ({ month: m.month, value: m.income }))} />

        {revenue ? (
          <>
            <Text style={s.h2}>Income by source (before GST)</Text>
            <View style={s.table}>
              <View style={s.th}>
                <Text style={[s.thText, { width: "40%" }]}>Source</Text>
                <Text style={[s.thText, { width: "20%", textAlign: "right" }]}>Invoices</Text>
                <Text style={[s.thText, { width: "20%", textAlign: "right" }]}>Trips</Text>
                <Text style={[s.thText, { width: "20%", textAlign: "right" }]}>Amount</Text>
              </View>
              {(
                [
                  ["Rural Experience", revenue.streams.rural_experience],
                  ["Jaipur Rugs sales", revenue.streams.jr_sales],
                  ["JR Farms sales", revenue.streams.jr_farms],
                ] as const
              ).map(([label, stream]) => (
                <View key={label} style={s.tr} wrap={false}>
                  <Text style={[s.td, { width: "40%" }]}>{label}</Text>
                  <Text style={[s.td, { width: "20%", textAlign: "right" }]}>{stream.invoices}</Text>
                  <Text style={[s.td, { width: "20%", textAlign: "right" }]}>{stream.visits}</Text>
                  <Text style={[s.td, { width: "20%", textAlign: "right" }]}>{formatRs(stream.amount)}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        <Heading spaced>Communities</Heading>
        <View style={s.kpiGrid}>
          <Kpi label="Artisan families engaged" value={participation.families_engaged.toLocaleString("en-IN")} hint={participation.pct_households === null ? "Not recorded yet (Villages)" : `${participation.pct_households}% of ${participation.total_households} households`} />
          <Kpi label="Women participants" value={participation.women_participants.toLocaleString("en-IN")} hint={participation.women_participants ? undefined : "Not recorded yet (Villages)"} />
          <Kpi label="Income per family" value={economic.income_per_family === null ? "—" : formatRs(economic.income_per_family)} />
        </View>
        <Text style={s.h2}>Partners by sector</Text>
        <Text style={[s.muted, s.small, { marginBottom: 6 }]}>
          {collaboration.total_partners} partner{collaboration.total_partners === 1 ? "" : "s"} across {collaboration.sectors_engaged} sector{collaboration.sectors_engaged === 1 ? "" : "s"}.
        </Text>
        <Bars items={data.bySector} />
      </Page>

      {/* Guest voice */}
      <Page size="A4" style={s.page}>
        <Chrome data={data} />
        <Heading>Guest voice</Heading>
        <Text style={[s.muted, { marginBottom: 14 }]}>
          {data.reviewRating.outOf10 === null
            ? "No rated reviews yet."
            : `Guests rate the experience ${data.reviewRating.outOf10.toFixed(1)} out of 10 on average, across ${data.reviewRating.rated} Airbnb and TripAdvisor reviews.`}
        </Text>
        {data.reviews.length === 0 ? (
          <Text style={s.note}>No reviews were written in this period.</Text>
        ) : (
          data.reviews.map((r, i) => (
            <View key={i} style={s.quote} wrap={false}>
              <Text style={s.quoteText}>“{r.text}”</Text>
              <Text style={[s.small, s.muted, { marginTop: 4 }]}>
                {r.reviewer} · {r.source}
                {r.date ? ` · ${formatReportDate(r.date)}` : ""}
                {r.rating ? ` · ${r.rating}/5` : ""}
              </Text>
            </View>
          ))
        )}

        <View break={data.insights.length > 0 && data.reviews.length > 2}>
          <Heading spaced>Trip insights</Heading>
          {data.insights.length === 0 ? (
            <Text style={s.note}>No insights were written for trips in this period. Add them in step 5 of a trip.</Text>
          ) : (
            data.insights.map((insight) => (
              <View key={insight.tripId} style={s.insight}>
                <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 9.5 }}>
                  {formatReportDate(insight.date)} · {insight.programs}
                </Text>
                {insight.villages ? <Text style={[s.small, s.muted, { marginBottom: 4 }]}>{insight.villages}</Text> : null}
                {insight.text ? <Text style={s.body}>{insight.text}</Text> : null}
                {insight.photoUrls.length ? (
                  <View style={s.photos} wrap={false}>
                    {insight.photoUrls.map((url) => (
                      // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
                      <Image key={url} src={url} style={s.photo} />
                    ))}
                  </View>
                ) : null}
                {insight.otherFiles.length ? (
                  <Text style={s.note}>Also attached: {insight.otherFiles.join(", ")}</Text>
                ) : null}
              </View>
            ))
          )}
        </View>
      </Page>

      {/* Trip list */}
      <Page size="A4" style={s.page}>
        <Chrome data={data} />
        <Heading>Trips in this period</Heading>
        <Text style={[s.muted, s.small, { marginBottom: 8 }]}>
          {data.trips.length} completed trip{data.trips.length === 1 ? "" : "s"}. The Excel export has every column.
        </Text>
        <View style={s.table}>
          <View fixed style={s.th}>
            {TRIP_COLS.map((c) => (
              <Text key={c.key} style={[s.thText, { width: c.width }, c.key === "invoiced" ? { textAlign: "right" } : c.key === "headcount" ? { textAlign: "right", paddingRight: 10 } : {}]}>
                {c.label}
              </Text>
            ))}
          </View>
          {data.trips.map((t) => (
            <View key={t.id} style={s.tr} wrap={false}>
              <Text style={[s.td, { width: TRIP_COLS[0].width }]}>{formatReportDate(t.date)}</Text>
              <Text style={[s.td, { width: TRIP_COLS[1].width }]}>{t.programs}</Text>
              <Text style={[s.td, { width: TRIP_COLS[2].width }]}>{t.visitorCategory}</Text>
              <Text style={[s.td, { width: TRIP_COLS[3].width }]}>{[t.contact, t.comingFrom].filter(Boolean).join(", ") || "—"}</Text>
              <Text style={[s.td, { width: TRIP_COLS[4].width, textAlign: "right", paddingRight: 10 }]}>{t.headcount ?? "—"}</Text>
              <Text style={[s.td, { width: TRIP_COLS[5].width }]}>{t.villages || "—"}</Text>
              <Text style={[s.td, { width: TRIP_COLS[6].width, textAlign: "right" }]}>{t.invoiced ? formatRs(t.invoiced) : "—"}</Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}

