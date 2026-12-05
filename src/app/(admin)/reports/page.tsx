import { DashboardFilters } from "@/components/admin/dashboard/dashboard-filters";
import { ReportPreview } from "@/components/admin/reports/report-preview";
import { getImpactReportData } from "@/lib/actions/reports";
import { requireActiveTeamMember } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { resolveDashboardFilters, type DashboardSearchParams } from "@/lib/visits/dashboard";

export const dynamic = "force-dynamic";

export default async function ReportsPage({ searchParams }: { searchParams: Promise<DashboardSearchParams> }) {
  await requireActiveTeamMember();
  const params = await searchParams;
  const filters = resolveDashboardFilters(params);
  const supabase = await createClient();
  const [{ data: villages }, report] = await Promise.all([
    supabase.from("villages").select("id, name").order("name"),
    getImpactReportData(params),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Reports</h1>
        <p className="text-sm text-muted">
          The Rural Experience Impact report for any period: a branded PDF to share, or an Excel workbook with every number.
          It counts completed trips, like the dashboard.
        </p>
      </div>
      <DashboardFilters basePath="/reports" filters={filters} villages={villages ?? []} />
      {report.data ? (
        <ReportPreview data={report.data} params={params} />
      ) : (
        <p className="text-sm text-danger">{report.error ?? "The report could not be loaded."}</p>
      )}
    </div>
  );
}
