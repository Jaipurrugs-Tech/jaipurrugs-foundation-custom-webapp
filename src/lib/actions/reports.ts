"use server";

import { requireActiveTeamMember } from "@/lib/auth/session";
import { previousPeriod, wholeMonths } from "@/lib/reports/period";
import { loadReviewRating } from "@/lib/dashboard/review-rating";
import type { ImpactReportData, ReportInsight, ReportPeriodTotals, ReportReview, ReportSegment, ReportTrip } from "@/lib/reports/types";
import { chunk, fetchAll } from "@/lib/supabase/fetch-all";
import { createClient } from "@/lib/supabase/server";
import { PROGRAM_CATEGORIES, bookingChannelLabel, programLabel, programsLabel, visitorCategoryLabel } from "@/lib/visits/constants";
import {
  ALL_PROGRAMS,
  dashboardRpcArgs,
  parseDashboardStats,
  parseRevenueStats,
  resolveDashboardFilters,
  type DashboardSearchParams,
  type LabelValue,
} from "@/lib/visits/dashboard";
import { INSIGHTS_BUCKET } from "@/lib/visits/insights";
import { attachVisitRelations, loadVisitReference } from "@/lib/visits/queries";

const MAX_PHOTOS_PER_TRIP = 4;
const MAX_PHOTOS = 24;
const MAX_QUOTES = 5;
const DRAWABLE = new Set(["image/png", "image/jpeg"]);

const nonZero = (items: LabelValue[]) => items.filter((i) => i.value > 0);
const sum = (items: LabelValue[]) => items.reduce((n, i) => n + i.value, 0);
const BOOKED = ["confirmed", "booking_done", "completed"];

function clip(text: string, max: number) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

function countBy(labels: string[]): LabelValue[] {
  const counts = new Map<string, number>();
  for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1);
  return [...counts.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

/**
 * Everything the Impact report shows for the chosen period and filters (the same ones
 * as the dashboard, so the report's numbers match it). Counts completed trips only.
 */
export async function getImpactReportData(
  params: DashboardSearchParams,
): Promise<{ data?: ImpactReportData; error?: string }> {
  const { email } = await requireActiveTeamMember();
  const filters = resolveDashboardFilters(params);
  const args = dashboardRpcArgs(filters);
  const prev = previousPeriod(filters);
  const supabase = await createClient();
  const filtered =
    filters.program !== ALL_PROGRAMS || Boolean(filters.visitorCategory || filters.bookingChannel || filters.villageId);

  const [
    { data: rawStats, error: statsError },
    { data: feedback },
    { data: rawRevenue },
    { data: rawPrevStats },
    reference,
    reviewRating,
    { data: claims },
  ] = await Promise.all([
    supabase.rpc("dashboard_stats", args),
    supabase.rpc("dashboard_feedback_stats", args),
    supabase.rpc("dashboard_revenue_stats", args),
    supabase.rpc("dashboard_stats", { ...args, p_from: prev.from, p_to: prev.to }),
    loadVisitReference(supabase),
    loadReviewRating(supabase).catch(() => ({ outOf10: null, rated: 0 })),
    supabase.auth.getClaims(),
  ]);
  const stats = statsError ? null : parseDashboardStats(rawStats, feedback);
  if (!stats) return { error: "The report numbers could not be loaded. Try again." };
  const prevStats = parseDashboardStats(rawPrevStats);

  // Completed trips in the period, with the dashboard's filters.
  let rows;
  try {
    rows = await fetchAll((from, to) => {
      let query = supabase
        .from("visits")
        .select("*")
        .eq("status", "completed")
        .gte("visit_date", filters.from)
        .lte("visit_date", filters.to);
      if (filters.program !== ALL_PROGRAMS) query = query.contains("program_categories", [filters.program]);
      if (filters.visitorCategory) query = query.eq("visitor_category", filters.visitorCategory);
      if (filters.bookingChannel) query = query.eq("booking_channel", filters.bookingChannel);
      return query.order("visit_date").order("id").range(from, to);
    });
  } catch {
    return { error: "The trips could not be loaded. Try again." };
  }
  const visits = (await attachVisitRelations(supabase, rows)).filter(
    (v) => !filters.villageId || v.villageIds.includes(filters.villageId),
  );

  const villageName = new Map(reference.villages.map((v) => [v.id, v.name]));
  const facilitatorName = new Map(reference.facilitators.map((f) => [f.id, f.name]));
  const partnerName = new Map(reference.partners.map((p) => [p.id, p.name]));
  const programsOf = (v: (typeof visits)[number]) =>
    v.program_categories?.length ? programsLabel(v.program_categories) : v.visit_type;

  const trips: ReportTrip[] = visits.map((v) => ({
    id: v.id,
    date: v.visit_date ?? filters.from,
    endDate: v.end_date,
    programs: programsOf(v),
    status: v.status,
    visitorCategory: v.visitor_category ? visitorCategoryLabel(v.visitor_category) : "—",
    bookingChannel: v.booking_channel ? bookingChannelLabel(v.booking_channel) : "—",
    contact: v.primaryGuest?.name ?? null,
    comingFrom: v.origin_place,
    headcount: v.headcount,
    villages: v.villageIds.map((id) => villageName.get(id) ?? "").filter(Boolean).join(", "),
    facilitators: v.facilitatorIds.map((id) => facilitatorName.get(id) ?? "").filter(Boolean).join(", "),
    partner: v.partner_id ? (partnerName.get(v.partner_id) ?? null) : null,
    invoiced: v.taxInvoices.reduce((sum, t) => sum + Number(t.amount), 0),
    toArtisans: v.amount_to_artisans === null ? null : Number(v.amount_to_artisans),
    insights: v.insights?.trim() || null,
  }));

  // Insights: the written text plus photos from step 5 of the trip form.
  const files: { visit_id: string; storage_path: string; content_type: string; file_name: string }[] = [];
  for (const ids of chunk(trips.map((t) => t.id))) {
    const { data } = await supabase
      .from("visit_insight_files")
      .select("visit_id, storage_path, content_type, file_name")
      .in("visit_id", ids)
      .order("created_at");
    files.push(...(data ?? []));
  }
  const insights: ReportInsight[] = [];
  let photos = 0;
  for (const trip of trips) {
    const tripFiles = files.filter((f) => f.visit_id === trip.id);
    if (!trip.insights && tripFiles.length === 0) continue;
    const drawable = tripFiles.filter((f) => DRAWABLE.has(f.content_type)).slice(0, MAX_PHOTOS_PER_TRIP);
    const take = drawable.slice(0, Math.max(0, MAX_PHOTOS - photos));
    photos += take.length;
    const photoUrls: string[] = [];
    if (take.length) {
      const { data: signed } = await supabase.storage
        .from(INSIGHTS_BUCKET)
        .createSignedUrls(take.map((f) => f.storage_path), 900);
      for (const s of signed ?? []) if (s.signedUrl) photoUrls.push(s.signedUrl);
    }
    insights.push({
      tripId: trip.id,
      date: trip.date,
      programs: trip.programs,
      villages: trip.villages,
      text: trip.insights ?? "",
      photoUrls,
      otherFiles: tripFiles.filter((f) => !take.includes(f)).map((f) => f.file_name),
    });
  }

  // Guest voice: well-rated public reviews written during the period.
  const { data: reviewRows } = await supabase
    .from("reviews")
    .select("source, reviewer_name, rating, reviewed_at, review_text")
    .gte("reviewed_at", filters.from)
    .lte("reviewed_at", filters.to)
    .or("rating.gte.4,rating.is.null")
    .order("reviewed_at", { ascending: false })
    .limit(200);
  const reviews: ReportReview[] = (reviewRows ?? [])
    .filter((r) => r.review_text.trim().length >= 60)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.review_text.length - a.review_text.length)
    .slice(0, MAX_QUOTES)
    .map((r) => ({
      source: r.source === "tripadvisor" ? "TripAdvisor" : "Airbnb",
      reviewer: r.reviewer_name,
      rating: r.rating,
      date: r.reviewed_at,
      text: r.review_text.trim().length > 420 ? `${r.review_text.trim().slice(0, 417)}…` : r.review_text.trim(),
    }));

  // Page 1: the one-page dashboard.
  const programIds = (v: (typeof visits)[number]) =>
    v.program_categories?.length ? v.program_categories : [v.program_category];
  const segments: ReportSegment[] = PROGRAM_CATEGORIES.map((p) => {
    const onProgram = visits.filter((v) => programIds(v).includes(p.id));
    const groups = new Map<string, number>();
    for (const v of onProgram) {
      const label = v.visitor_category ? visitorCategoryLabel(v.visitor_category) : "Not set";
      groups.set(label, (groups.get(label) ?? 0) + 1);
    }
    return {
      label: p.label,
      visits: onProgram.length,
      visitors: onProgram.reduce((n, v) => n + (v.headcount ?? 0), 0),
      notes: [...groups.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([label, n]) => `${label} (${n})`)
        .join(", "),
    };
  });
  const profile = new Map<string, number>();
  for (const v of visits) {
    const label = v.visitor_category ? visitorCategoryLabel(v.visitor_category) : "Not set";
    profile.set(label, (profile.get(label) ?? 0) + (v.headcount ?? 0));
  }

  const countRows = async (query: PromiseLike<{ count: number | null }>) => (await query).count ?? 0;
  const inPeriod = (from: string, to: string) => ({ from: `${from}T00:00:00+05:30`, to: `${to}T23:59:59.999+05:30` });
  const cur = inPeriod(filters.from, filters.to);
  const before = inPeriod(prev.from, prev.to);
  let bookingsQuery = supabase
    .from("visits")
    .select("id", { count: "exact", head: true })
    .in("status", BOOKED)
    .gte("visit_date", filters.from)
    .lte("visit_date", filters.to);
  if (filters.program !== ALL_PROGRAMS) bookingsQuery = bookingsQuery.contains("program_categories", [filters.program]);
  if (filters.visitorCategory) bookingsQuery = bookingsQuery.eq("visitor_category", filters.visitorCategory);
  if (filters.bookingChannel) bookingsQuery = bookingsQuery.eq("booking_channel", filters.bookingChannel);

  const [enquiries, confirmedBookings, newPartners, prevNewPartners, reviewsInPeriod, expenseRows] = await Promise.all([
    countRows(supabase.from("leads").select("id", { count: "exact", head: true }).gte("created_at", cur.from).lte("created_at", cur.to)),
    countRows(bookingsQuery),
    countRows(supabase.from("partners").select("id", { count: "exact", head: true }).gte("created_at", cur.from).lte("created_at", cur.to)),
    countRows(supabase.from("partners").select("id", { count: "exact", head: true }).gte("created_at", before.from).lte("created_at", before.to)),
    countRows(supabase.from("reviews").select("id", { count: "exact", head: true }).gte("reviewed_at", filters.from).lte("reviewed_at", filters.to)),
    fetchAll((from, to) =>
      supabase
        .from("expenses")
        .select("amount, visit_id")
        .gte("expense_date", filters.from)
        .lte("expense_date", filters.to)
        .order("id")
        .range(from, to),
    ).catch(() => [] as { amount: number; visit_id: string | null }[]),
  ]);
  const tripIds = new Set(trips.map((t) => t.id));
  const operatingExpenses = expenseRows
    .filter((e) => !filtered || (e.visit_id !== null && tripIds.has(e.visit_id)))
    .reduce((n, e) => n + Number(e.amount), 0);

  const current: ReportPeriodTotals = {
    from: filters.from,
    to: filters.to,
    visits: stats.reach.visits,
    visitors: stats.reach.visitors,
    revenue: stats.economic.total_income,
    newPartners,
    villageVisits: sum(stats.reach.by_village),
  };
  const previous: ReportPeriodTotals | null = prevStats
    ? {
        from: prev.from,
        to: prev.to,
        visits: prevStats.reach.visits,
        visitors: prevStats.reach.visitors,
        revenue: prevStats.economic.total_income,
        newPartners: prevNewPartners,
        villageVisits: sum(prevStats.reach.by_village),
      }
    : null;

  const parsedRevenue = parseRevenueStats(rawRevenue);
  const metadata = (claims?.claims?.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = typeof metadata.full_name === "string" ? metadata.full_name : typeof metadata.name === "string" ? metadata.name : null;

  const filterLabels: string[] = [];
  if (filters.program !== ALL_PROGRAMS) filterLabels.push(`Program: ${programLabel(filters.program)}`);
  if (filters.visitorCategory) filterLabels.push(`Visitor category: ${visitorCategoryLabel(filters.visitorCategory)}`);
  if (filters.bookingChannel) filterLabels.push(`Booking channel: ${bookingChannelLabel(filters.bookingChannel)}`);
  if (filters.villageId) filterLabels.push(`Location: ${villageName.get(filters.villageId) ?? "Selected location"}`);

  return {
    data: {
      generatedAt: new Date().toISOString(),
      dashboard: {
        preparedBy: fullName ?? email,
        months: wholeMonths(filters),
        segments,
        visitorProfile: [...profile.entries()].map(([label, value]) => ({ label, value })).filter((p) => p.value > 0).sort((a, b) => b.value - a.value),
        operatingExpenses,
        revenueByCategory: (parsedRevenue?.by_category ?? [])
          .map((r) => ({ label: r.category === "unspecified" ? "Not set" : visitorCategoryLabel(r.category), value: Number(r.revenue) }))
          .filter((r) => r.value > 0)
          .sort((a, b) => b.value - a.value),
        current,
        previous,
        enquiries,
        confirmedBookings,
        cancellations: stats.operations.cancelled_in_range,
        satisfaction:
          stats.quality.feedback_count > 0 && stats.quality.avg_rating !== null
            ? { value: stats.quality.avg_rating, source: "feedback" }
            : { value: reviewRating.outOf10 === null ? null : Math.round((reviewRating.outOf10 / 2) * 10) / 10, source: "reviews" },
        testimonials: stats.quality.feedback_count + reviewsInPeriod,
        highlights: insights
          .filter((i) => i.text)
          .slice(0, 3)
          .map((i) => `${i.programs}${i.villages ? `, ${i.villages}` : ""}: ${clip(i.text, 190)}`),
      },
      period: { label: filters.rangeLabel, from: filters.from, to: filters.to },
      filters: filterLabels,
      stats,
      revenue: parsedRevenue,
      byProgram: countBy(visits.flatMap((v) => (v.program_categories?.length ? v.program_categories.map(programLabel) : [v.visit_type]))),
      byCategory: nonZero(stats.reach.by_category).map((r) => ({ ...r, label: visitorCategoryLabel(r.label) })),
      byChannel: nonZero(stats.reach.by_channel).map((r) => ({
        ...r,
        label: r.label === "partner_agency" ? "Agency" : bookingChannelLabel(r.label),
      })),
      byVillage: nonZero(stats.reach.by_village),
      bySector: nonZero(stats.collaboration.by_sector).map((r) => ({
        ...r,
        label: r.label === "civil_society" ? "Civil society" : r.label.charAt(0).toUpperCase() + r.label.slice(1),
      })),
      reviewRating,
      reviews,
      insights,
      trips,
    },
  };
}
