"use client";

import { useState } from "react";
import { ArrowDownToLine, Eye } from "@gravity-ui/icons";
import { Button, toast } from "@heroui/react";
import { formatReportDate, formatRs } from "@/lib/reports/format";
import { downloadImpactExcel, downloadImpactPdf, previewImpactPdf } from "@/lib/reports/download";
import type { ImpactReportData } from "@/lib/reports/types";
import type { DashboardSearchParams } from "@/lib/visits/dashboard";
import { StatCard } from "../visits/stat-card";

type Job = "preview" | "pdf" | "excel";

const SECTIONS = [
  ["One page", "The Rural Experiences dashboard format on a single A4 landscape page"],
  ["01–03", "Overall performance, visit & visitor segmentation, business & financial performance"],
  ["Trips", "The latest 15 completed trips (the rest are counted; all are in Excel)"],
  ["04–07", "Growth vs the previous period, visitor experience with a guest quote, community impact & highlights, outlook"],
  ["Blank lines", "Targets, impact index and the five impact dimensions aren't tracked in the app yet; fill them in by hand"],
] as const;

export function ReportPreview({ data, params }: { data: ImpactReportData; params: DashboardSearchParams }) {
  const [busy, setBusy] = useState<Job | null>(null);
  const { reach, economic, participation } = data.stats;
  const photos = data.insights.reduce((n, i) => n + i.photoUrls.length, 0);

  async function run(job: Job) {
    setBusy(job);
    try {
      if (job === "preview") await previewImpactPdf(params);
      else if (job === "pdf") await downloadImpactPdf(params);
      else await downloadImpactExcel(params);
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : "Could not build the report.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Rural Experiences · Performance & impact dashboard</h2>
            <p className="text-sm text-muted">
              {formatReportDate(data.period.from)} – {formatReportDate(data.period.to)}
              {data.filters.length ? ` · ${data.filters.join(" · ")}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button isDisabled={busy !== null} isPending={busy === "preview"} variant="tertiary" onPress={() => void run("preview")}>
              <Eye className="size-4" />
              Preview PDF
            </Button>
            <Button isDisabled={busy !== null} isPending={busy === "excel"} variant="secondary" onPress={() => void run("excel")}>
              <ArrowDownToLine className="size-4" />
              Download Excel
            </Button>
            <Button isDisabled={busy !== null} isPending={busy === "pdf"} onPress={() => void run("pdf")}>
              <ArrowDownToLine className="size-4" />
              Download PDF
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <StatCard compact label="Trips completed" value={reach.visits} />
          <StatCard compact label="Visitors" value={reach.visitors} />
          <StatCard compact label="Villages active" value={participation.active_villages} />
          <StatCard compact label="Total income" value={formatRs(economic.total_income).replace("Rs ", "₹")} />
          <StatCard
            compact
            label="To artisan families"
            value={formatRs(economic.income_to_artisans).replace("Rs ", "₹")}
            hint={economic.pct_to_artisans === null ? undefined : `${economic.pct_to_artisans}% of income`}
          />
          <StatCard
            compact
            label="Review rating"
            value={data.reviewRating.outOf10 === null ? "—" : `${data.reviewRating.outOf10.toFixed(1)} / 10`}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-5 shadow-2xs">
          <h3 className="mb-3 text-sm font-semibold">What the PDF contains</h3>
          <ol className="flex flex-col gap-2 text-sm">
            {SECTIONS.map(([title, detail], i) => (
              <li key={title} className="flex gap-3">
                <span className="w-5 shrink-0 text-muted">{i + 1}.</span>
                <span>
                  <span className="font-medium">{title}</span>
                  <span className="text-muted"> · {detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5 shadow-2xs">
          <h3 className="mb-3 text-sm font-semibold">In this period</h3>
          <ul className="flex flex-col gap-2 text-sm">
            <li>
              <span className="font-medium">{data.trips.length}</span> completed trip{data.trips.length === 1 ? "" : "s"}
            </li>
            <li>
              <span className="font-medium">{data.reviews.length}</span> review quote{data.reviews.length === 1 ? "" : "s"}
              {data.reviews.length === 0 ? <span className="text-muted"> (no reviews written in this period)</span> : null}
            </li>
            <li>
              <span className="font-medium">{data.insights.length}</span> trip{data.insights.length === 1 ? "" : "s"} with insights
              {photos ? <span className="text-muted"> · {photos} photo{photos === 1 ? "" : "s"}</span> : null}
              {data.insights.length === 0 ? <span className="text-muted"> (add them in step 5 of a trip)</span> : null}
            </li>
          </ul>
          <h3 className="mb-2 mt-5 text-sm font-semibold">Excel workbook</h3>
          <p className="text-sm text-muted">
            Sheets: Dashboard (page 1 as a sheet), Summary, Monthly, Breakdowns, Income by source, Trips (every column), Reviews and Insights.
          </p>
        </div>
      </div>
    </div>
  );
}
