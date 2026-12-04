"use server";

import { revalidatePath } from "next/cache";
import { requireActiveTeamMember } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { INSIGHTS_BUCKET, INSIGHT_FILE_TYPES, insightFileProblem } from "@/lib/visits/insights";

export type InsightFile = {
  id: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The images and PDFs attached to a trip's insights, oldest first. */
export async function listInsightFiles(visitId: string): Promise<{ files?: InsightFile[]; error?: string }> {
  await requireActiveTeamMember();
  if (!UUID.test(visitId)) return { error: "Unknown trip." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("visit_insight_files")
    .select("id, file_name, content_type, size_bytes, created_at")
    .eq("visit_id", visitId)
    .order("created_at");
  if (error) return { error: "Could not load the attachments." };
  return { files: data ?? [] };
}

/** Attaches one image or PDF to a trip's insights. */
export async function uploadInsightFile(visitId: string, formData: FormData): Promise<{ file?: InsightFile; error?: string }> {
  const { email } = await requireActiveTeamMember();
  if (!UUID.test(visitId)) return { error: "Unknown trip." };
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose a file first." };
  const problem = insightFileProblem(file);
  if (problem) return { error: problem };

  const supabase = await createClient();
  const { data: visit } = await supabase.from("visits").select("id").eq("id", visitId).maybeSingle();
  if (!visit) return { error: "That trip no longer exists." };

  const path = `${visitId}/${crypto.randomUUID()}.${INSIGHT_FILE_TYPES[file.type]}`;
  const { error: uploadError } = await supabase.storage
    .from(INSIGHTS_BUCKET)
    .upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });
  if (uploadError) return { error: `Could not upload ${file.name}.` };

  const { data: row, error } = await supabase
    .from("visit_insight_files")
    .insert({
      visit_id: visitId,
      storage_path: path,
      file_name: file.name.slice(0, 200) || "attachment",
      content_type: file.type,
      size_bytes: file.size,
      uploaded_by: email,
    })
    .select("id, file_name, content_type, size_bytes, created_at")
    .single();
  if (error || !row) {
    await supabase.storage.from(INSIGHTS_BUCKET).remove([path]);
    return { error: `Could not save ${file.name}.` };
  }
  revalidatePath("/trips");
  return { file: row };
}

/** Removes an attachment and its stored file. */
export async function deleteInsightFile(fileId: string): Promise<{ error?: string }> {
  await requireActiveTeamMember();
  if (!UUID.test(fileId)) return { error: "Unknown file." };
  const supabase = await createClient();
  const { data: row } = await supabase.from("visit_insight_files").select("storage_path").eq("id", fileId).maybeSingle();
  if (!row) return {};
  const { error } = await supabase.from("visit_insight_files").delete().eq("id", fileId);
  if (error) return { error: "Could not remove the file." };
  await supabase.storage.from(INSIGHTS_BUCKET).remove([row.storage_path]);
  revalidatePath("/trips");
  return {};
}

/** A short-lived link to open an attachment. */
export async function getInsightFileUrl(fileId: string): Promise<{ url?: string; error?: string }> {
  await requireActiveTeamMember();
  if (!UUID.test(fileId)) return { error: "Unknown file." };
  const supabase = await createClient();
  const { data: row } = await supabase.from("visit_insight_files").select("storage_path").eq("id", fileId).maybeSingle();
  if (!row) return { error: "That file no longer exists." };
  const { data } = await supabase.storage.from(INSIGHTS_BUCKET).createSignedUrl(row.storage_path, 600);
  if (!data?.signedUrl) return { error: "Could not open the file." };
  return { url: data.signedUrl };
}
