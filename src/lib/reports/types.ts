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

export type ImpactReportData = {
  generatedAt: string;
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
