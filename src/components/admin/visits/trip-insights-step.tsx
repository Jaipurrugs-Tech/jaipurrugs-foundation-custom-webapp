"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpFromLine, TrashBin } from "@gravity-ui/icons";
import { Button, Label, Spinner, TextArea, TextField } from "@heroui/react";
import {
  deleteInsightFile,
  getInsightFileUrl,
  listInsightFiles,
  uploadInsightFile,
  type InsightFile,
} from "@/lib/actions/trip-insights";
import { INSIGHT_FILE_ACCEPT, formatFileSize, insightFileProblem } from "@/lib/visits/insights";

/** Attachment changes made in the form, applied only when the trip is saved. */
export type InsightDrafts = {
  /** Already-saved attachments; null until loaded. */
  saved: InsightFile[] | null;
  /** Saved attachments marked for removal. */
  removedIds: string[];
  /** New files waiting to be uploaded. */
  pending: { key: string; file: File }[];
};

export const EMPTY_INSIGHT_DRAFTS: InsightDrafts = { saved: null, removedIds: [], pending: [] };

/**
 * Uploads the new files and removes the marked ones for a saved trip.
 * Returns the drafts still outstanding (the ones that failed) and any error messages.
 */
export async function applyInsightDrafts(
  visitId: string,
  drafts: InsightDrafts,
): Promise<{ remaining: InsightDrafts; errors: string[] }> {
  const errors: string[] = [];
  const removedIds: string[] = [];
  for (const id of drafts.removedIds) {
    const result = await deleteInsightFile(id);
    if (result.error) {
      errors.push(result.error);
      removedIds.push(id);
    }
  }
  const pending: InsightDrafts["pending"] = [];
  const uploaded: InsightFile[] = [];
  for (const item of drafts.pending) {
    const body = new FormData();
    body.set("file", item.file);
    const result = await uploadInsightFile(visitId, body);
    if (result.error || !result.file) {
      errors.push(result.error ?? `Could not upload ${item.file.name}.`);
      pending.push(item);
    } else {
      uploaded.push(result.file);
    }
  }
  const saved = drafts.saved
    ? [...drafts.saved.filter((f) => !drafts.removedIds.includes(f.id) || removedIds.includes(f.id)), ...uploaded]
    : null;
  return { remaining: { saved, removedIds, pending }, errors };
}

async function openInsightFile(id: string) {
  const tab = window.open("", "_blank");
  const result = await getInsightFileUrl(id);
  if (result.error || !result.url) {
    tab?.close();
    window.alert(result.error ?? "Could not open the file.");
    return;
  }
  if (tab) tab.location.href = result.url;
  else window.open(result.url, "_blank");
}

export function TripInsightsStep({
  visitId,
  insights,
  onInsightsChange,
  drafts,
  onDraftsChange,
}: {
  visitId: string | null;
  insights: string;
  onInsightsChange: (value: string) => void;
  drafts: InsightDrafts;
  onDraftsChange: (update: (prev: InsightDrafts) => InsightDrafts) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const needsLoad = visitId !== null && drafts.saved === null;

  useEffect(() => {
    if (!needsLoad || !visitId) return;
    let cancelled = false;
    listInsightFiles(visitId).then((result) => {
      if (cancelled) return;
      if (result.error) setLoadError(result.error);
      else onDraftsChange((prev) => ({ ...prev, saved: result.files ?? [] }));
    });
    return () => {
      cancelled = true;
    };
  }, [needsLoad, visitId, onDraftsChange]);

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const problems: string[] = [];
    const accepted: InsightDrafts["pending"] = [];
    for (const file of Array.from(files)) {
      const problem = insightFileProblem(file);
      if (problem) problems.push(problem);
      else accepted.push({ key: crypto.randomUUID(), file });
    }
    setPickError(problems.length ? problems.join(" ") : null);
    if (accepted.length) onDraftsChange((prev) => ({ ...prev, pending: [...prev.pending, ...accepted] }));
  }

  const savedShown = (drafts.saved ?? []).filter((f) => !drafts.removedIds.includes(f.id));
  const hasFiles = savedShown.length > 0 || drafts.pending.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <TextField value={insights} onChange={onInsightsChange}>
        <Label>Insights</Label>
        <TextArea
          placeholder="What stood out on this trip: what guests responded to, what worked, what to change next time, ideas, observations."
          rows={7}
        />
      </TextField>

      <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-sm font-medium">Images and PDFs</span>
            <p className="text-xs text-muted">PNG, JPEG, WebP or PDF, up to 8 MB each. Saved with the trip.</p>
          </div>
          <input
            ref={fileInput}
            multiple
            accept={INSIGHT_FILE_ACCEPT}
            className="hidden"
            type="file"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <Button size="sm" variant="secondary" onPress={() => fileInput.current?.click()}>
            <ArrowUpFromLine className="size-4" />
            Attach files
          </Button>
        </div>

        {needsLoad && !loadError ? (
          <p className="flex items-center gap-2 text-xs text-muted">
            <Spinner size="sm" />
            Loading attachments…
          </p>
        ) : null}
        {loadError ? <p className="text-xs text-danger">{loadError}</p> : null}
        {pickError ? <p className="text-xs text-danger">{pickError}</p> : null}

        {hasFiles ? (
          <ul className="flex flex-col divide-y divide-border/60 text-sm">
            {savedShown.map((file) => (
              <li key={file.id} className="flex items-center justify-between gap-2 py-1.5">
                <button
                  className="min-w-0 truncate text-left text-accent hover:underline"
                  type="button"
                  onClick={() => void openInsightFile(file.id)}
                >
                  {file.file_name}
                </button>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                  {formatFileSize(file.size_bytes)}
                  <Button
                    isIconOnly
                    aria-label={`Remove ${file.file_name}`}
                    size="sm"
                    variant="ghost"
                    onPress={() => onDraftsChange((prev) => ({ ...prev, removedIds: [...prev.removedIds, file.id] }))}
                  >
                    <TrashBin className="size-4" />
                  </Button>
                </span>
              </li>
            ))}
            {drafts.pending.map((item) => (
              <li key={item.key} className="flex items-center justify-between gap-2 py-1.5">
                <span className="min-w-0 truncate">{item.file.name}</span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                  {formatFileSize(item.file.size)} · uploads on save
                  <Button
                    isIconOnly
                    aria-label={`Remove ${item.file.name}`}
                    size="sm"
                    variant="ghost"
                    onPress={() =>
                      onDraftsChange((prev) => ({ ...prev, pending: prev.pending.filter((p) => p.key !== item.key) }))
                    }
                  >
                    <TrashBin className="size-4" />
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        ) : !needsLoad ? (
          <p className="text-xs text-muted">No files attached.</p>
        ) : null}
        {drafts.removedIds.length > 0 ? (
          <p className="text-xs text-warning">
            {drafts.removedIds.length} file{drafts.removedIds.length === 1 ? "" : "s"} will be removed when you save.
          </p>
        ) : null}
      </div>
    </div>
  );
}
