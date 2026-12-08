// The Impact report's data: built on the server (lib/actions/reports.ts), turned into
// a PDF (impact-pdf.tsx) or an Excel workbook (impact-excel.ts) in the browser.

import type { DashboardStats, LabelValue, RevenueStats } from "@/lib/visits/dashboard";

export type ReportTrip = {
  id: string;
  date: string;
  endDate: string | null;
  programs: string;
  status: string;
  visitorCategory: string;
  bookingChannel: string;
  contact: string | null;
  comingFrom: string | null;
  headcount: number | null;
  villages: string;
  facilitators: string;
  partner: string | null;
  /** Tax invoices recorded for the trip (incl. GST). */
  invoiced: number;
  toArtisans: number | null;
  insights: string | null;
};

export type ReportReview = {
  source: string;
  reviewer: string;
  rating: number | null;
  date: string | null;
  text: string;
};

export type ReportInsight = {
  tripId: string;
  date: string;
  programs: string;
  villages: string;
  text: string;
  /** Short-lived links to the trip's PNG / JPEG insight photos (PDFs and WebP aren't drawn). */
  photoUrls: string[];
  otherFiles: string[];
};

/** One row of "Visit & visitor segmentation": a program and who came on it. */
export type ReportSegment = { label: string; visits: number; visitors: number; notes: string };

/** Numbers for one side of "Growth & operational efficiency". */
export type ReportPeriodTotals = {
  from: string;
  to: string;
  visits: number;
  visitors: number;
  revenue: number;
  newPartners: number;
  /** Trip–village pairs: each village a completed trip went to. */
  villageVisits: number;
};

/** The extra numbers behind the one-page dashboard (page 1 of the PDF). */
export type ReportDashboard = {
  preparedBy: string | null;
  /** Whole calendar months in the period (1 = a monthly report), or null for other ranges. */
  months: number | null;
  segments: ReportSegment[];
  /** Visitors (headcount) by visitor category. */
  visitorProfile: LabelValue[];
  /** Finance → Expenses dated in the period (only the filtered trips' when a filter is on). */
  operatingExpenses: number;
  /** Rural Experience revenue (before GST) by visitor category. */
  revenueByCategory: LabelValue[];
  current: ReportPeriodTotals;
  previous: ReportPeriodTotals | null;
  /** Leads created in the period. */
  enquiries: number;
  /** Trips in the period that are confirmed, booked or completed. */
  confirmedBookings: number;
  cancellations: number;
  /** Out of 5: guest feedback if any was given, else the review rating. */
  satisfaction: { value: number | null; source: "feedback" | "reviews" };
  /** Feedback forms completed + reviews written in the period. */
  testimonials: number;
  /** Short lines for "Key highlights", from trip insights. */
  highlights: string[];
};

export type ImpactReportData = {
  generatedAt: string;
  dashboard: ReportDashboard;
  period: { label: string; from: string; to: string };
  /** Human-readable filters, e.g. ["Program: Rural Experience"]; empty when none. */
  filters: string[];
  stats: DashboardStats;
  revenue: RevenueStats | null;
  /** Reach breakdowns with display labels. */
  byProgram: LabelValue[];
  byCategory: LabelValue[];
  byChannel: LabelValue[];
  byVillage: LabelValue[];
  /** Partners by sector (private, public, civil society), labelled; zero rows dropped. */
  bySector: LabelValue[];
  /** Average review stars out of 10, all reviews (as on the dashboard). */
  reviewRating: { outOf10: number | null; rated: number };
  /** Up to 5 well-rated reviews from the period, for quotes. */
  reviews: ReportReview[];
  insights: ReportInsight[];
  /** Completed trips in the period (the ones the numbers count). */
  trips: ReportTrip[];
};
