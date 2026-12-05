"use server";

import { requireActiveTeamMember } from "@/lib/auth/session";
import { loadReviewRating } from "@/lib/dashboard/review-rating";
import type { ImpactReportData, ReportInsight, ReportReview, ReportTrip } from "@/lib/reports/types";
import { chunk, fetchAll } from "@/lib/supabase/fetch-all";
import { createClient } from "@/lib/supabase/server";
import { bookingChannelLabel, programLabel, programsLabel, visitorCategoryLabel } from "@/lib/visits/constants";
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
  await requireActiveTeamMember();
  const filters = resolveDashboardFilters(params);
  const args = dashboardRpcArgs(filters);
  const supabase = await createClient();

  const [{ data: rawStats, error: statsError }, { data: feedback }, { data: rawRevenue }, reference, reviewRating] =
    await Promise.all([
      supabase.rpc("dashboard_stats", args),
      supabase.rpc("dashboard_feedback_stats", args),
      supabase.rpc("dashboard_revenue_stats", args),
      loadVisitReference(supabase),
      loadReviewRating(supabase).catch(() => ({ outOf10: null, rated: 0 })),
    ]);
  const stats = statsError ? null : parseDashboardStats(rawStats, feedback);
  if (!stats) return { error: "The report numbers could not be loaded. Try again." };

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

  const filterLabels: string[] = [];
  if (filters.program !== ALL_PROGRAMS) filterLabels.push(`Program: ${programLabel(filters.program)}`);
  if (filters.visitorCategory) filterLabels.push(`Visitor category: ${visitorCategoryLabel(filters.visitorCategory)}`);
  if (filters.bookingChannel) filterLabels.push(`Booking channel: ${bookingChannelLabel(filters.bookingChannel)}`);
  if (filters.villageId) filterLabels.push(`Location: ${villageName.get(filters.villageId) ?? "Selected location"}`);

  return {
    data: {
      generatedAt: new Date().toISOString(),
      period: { label: filters.rangeLabel, from: filters.from, to: filters.to },
      filters: filterLabels,
      stats,
      revenue: parseRevenueStats(rawRevenue),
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
