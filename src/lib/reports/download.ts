"use client";

import { getImpactReportData } from "@/lib/actions/reports";
import type { DashboardSearchParams } from "@/lib/visits/dashboard";
import { reportFileBase } from "./format";
import type { ImpactReportData } from "./types";

async function loadData(params: DashboardSearchParams): Promise<ImpactReportData> {
  const result = await getImpactReportData(params);
  if (result.error || !result.data) throw new Error(result.error ?? "Could not load the report.");
  return result.data;
}

function save(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Builds the PDF in the browser; the PDF renderer is only loaded when someone asks for it. */
async function buildPdf(data: ImpactReportData): Promise<Blob> {
  const [{ pdf }, { ImpactReportPdf, registerReportFont }, { createElement }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./impact-pdf"),
    import("react"),
  ]);
  registerReportFont(`${window.location.origin}/fonts/Geist-Regular.ttf`);
  return pdf(createElement(ImpactReportPdf, { data }) as Parameters<typeof pdf>[0]).toBlob();
}

export async function downloadImpactPdf(params: DashboardSearchParams) {
  const data = await loadData(params);
  save(await buildPdf(data), `${reportFileBase(data.period.from, data.period.to)}.pdf`);
}

/** Opens the PDF in a new tab (opened first, synchronously, so it isn't blocked as a pop-up). */
export async function previewImpactPdf(params: DashboardSearchParams) {
  const tab = window.open("", "_blank");
  try {
    const blob = await buildPdf(await loadData(params));
    const url = URL.createObjectURL(blob);
    if (tab) tab.location.href = url;
    else window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 120_000);
  } catch (error) {
    tab?.close();
    throw error;
  }
}

export async function downloadImpactExcel(params: DashboardSearchParams) {
  const data = await loadData(params);
  const { buildImpactWorkbook } = await import("./impact-excel");
  const workbook = await buildImpactWorkbook(data);
  const buffer = await workbook.xlsx.writeBuffer();
  save(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    `${reportFileBase(data.period.from, data.period.to)}.xlsx`,
  );
}
