// Trip insights (step 5 of the trip form): constants shared by the form and the
// server actions. See supabase/migrations/20261204100000_trip_insights.sql.

export const INSIGHTS_BUCKET = "trip-insights";

/** Matches the bucket's limit; stays under the 10 MB server-action body limit (next.config.ts). */
export const INSIGHT_FILE_MAX_BYTES = 8 * 1024 * 1024;

export const INSIGHT_FILE_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export const INSIGHT_FILE_ACCEPT = Object.keys(INSIGHT_FILE_TYPES).join(",");

/** Why a file can't be attached, or null when it can. */
export function insightFileProblem(file: { name: string; type: string; size: number }): string | null {
  if (!INSIGHT_FILE_TYPES[file.type]) return `${file.name}: attach images (PNG, JPEG, WebP) or PDFs only.`;
  if (file.size === 0) return `${file.name} is empty.`;
  if (file.size > INSIGHT_FILE_MAX_BYTES) return `${file.name} is over 8 MB.`;
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
