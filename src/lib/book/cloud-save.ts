// Saves the browser draft to the signed-in customer's account so it can be
// ordered: one `projects` row (design JSON) plus `project_images` rows and
// private files in the `photos` bucket. Photo ids are kept, so the saved
// design keeps pointing at the same images.
import type { Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { printedPagesFor, type CoverId, type SizeId } from "@/lib/catalog";
import { TRIMS, type BookKind } from "./trims";
import { PHOTO_BUCKET, uploadPhoto } from "@/lib/photos";
import { saveLocalDraft, startNewDraft, type StoredPhoto } from "./local-draft";
import { studioUsedImageIds, type StudioDesign } from "./studio";
import { withoutNarration } from "@/lib/narration/data";

/** Every page shape the editor can lay out (the trims in trims.ts). The A4 sizes in the catalogue are not among them yet. */
export const STUDIO_ORDER_SIZES: SizeId[] = TRIMS.map((t) => t.id);

/**
 * Printed page count for a design: interior pages rounded up to the next
 * allowed step (unused pages print blank). Null when the book is too long.
 */
export function printedPageCount(interiorPages: number, kind: BookKind = "photo"): number | null {
  return printedPagesFor(interiorPages, kind);
}

/** Plain-language note when the printed book will have blank pages the customer didn't design. */
export function blankPagesNote(interiorPages: number, kind: BookKind = "photo"): { printed: number; blank: number; text: string } | null {
  const printed = printedPageCount(interiorPages, kind);
  if (printed === null || printed <= interiorPages) return null;
  const blank = printed - interiorPages;
  return { printed, blank, text: `You designed ${interiorPages} page${interiorPages === 1 ? "" : "s"}; it prints as ${printed} (${blank} blank page${blank === 1 ? "" : "s"} at the end).` };
}

export type OrderOptions = { size: SizeId; cover: CoverId; pages: number };

export type SaveProgress = { done: number; total: number; current?: string; attempt?: number };

/** Retries a flaky step (slow or dropped connections) with a growing pause. */
export async function withRetry<T>(fn: () => Promise<T>, attempts = 3, onRetry?: (attempt: number) => void, pauseMs = 1500): Promise<T> {
  let last: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      if (attempt < attempts) { onRetry?.(attempt + 1); await new Promise((r) => setTimeout(r, pauseMs * attempt)); }
    }
  }
  throw last instanceof Error ? last : new Error("Upload failed");
}

/**
 * Creates or updates the account copy of the draft and returns its project id.
 * `existingId` is reused while that project is still an editable draft.
 */
export async function saveDesignToAccount(args: {
  userId: string;
  existingId?: string | undefined;
  title: string;
  design: StudioDesign;
  photos: { id: string; file: File }[];
  options: OrderOptions;
  onProgress?: (p: SaveProgress) => void;
}): Promise<string> {
  const { userId, title, design, photos, options } = args;
  const fields = {
    title: title.trim().slice(0, 120) || "My memory book",
    occasion: design.occasionId ?? "general",
    template_id: design.templateId ?? "custom",
    size: options.size,
    cover_type: options.cover,
    page_count: options.pages,
    // The recordings stay in this browser: only the design itself is sent.
    design: withoutNarration(design) as unknown as Json,
  };

  let projectId: string | null = null;
  if (args.existingId) {
    const { data } = await supabase
      .from("projects")
      .select("id, status")
      .eq("id", args.existingId)
      .maybeSingle();
    if (data?.status === "draft") projectId = data.id;
  }
  if (projectId) {
    const { error } = await supabase.from("projects").update(fields).eq("id", projectId);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from("projects")
      .insert({ ...fields, user_id: userId })
      .select("id")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Could not save your book");
    projectId = data.id;
  }

  const { data: existing, error: listError } = await supabase
    .from("project_images")
    .select("id, storage_path, preview_path")
    .eq("project_id", projectId);
  if (listError) throw new Error(listError.message);
  // Only photos the design actually uses are kept with the book (and later sent to print).
  const used = studioUsedImageIds(design);
  const stale = (existing ?? []).filter((i) => !used.has(i.id));
  if (stale.length) {
    await supabase.storage.from(PHOTO_BUCKET).remove(stale.flatMap((i) => [i.storage_path, i.preview_path]));
    const { error: delError } = await supabase.from("project_images").delete().in("id", stale.map((i) => i.id));
    if (delError) throw new Error(delError.message);
  }
  const uploaded = new Set((existing ?? []).map((i) => i.id));
  const pending = photos.filter((p) => used.has(p.id) && !uploaded.has(p.id));
  args.onProgress?.({ done: 0, total: pending.length });
  for (const [i, photo] of pending.entries()) {
    args.onProgress?.({ done: i, total: pending.length, current: photo.file.name });
    // A half-finished earlier attempt may have stored the file; uploadPhoto refuses to overwrite,
    // so a retry removes leftovers for this photo first.
    await withRetry(
      async () => uploadPhoto(photo.file, userId, projectId!, photo.id),
      3,
      async (attempt) => {
        args.onProgress?.({ done: i, total: pending.length, current: photo.file.name, attempt });
        const base = `${userId}/${projectId}/${photo.id}`;
        const ext = (photo.file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        await supabase.storage.from(PHOTO_BUCKET).remove([`${base}.${ext}`, `${base}.preview.jpg`]);
      },
    );
    args.onProgress?.({ done: i + 1, total: pending.length });
  }
  return projectId;
}

/**
 * Loads an account copy back into this browser's draft so it can be edited on any device:
 * the design JSON plus every original photo from the private `photos` bucket.
 */
export async function loadAccountProjectIntoDraft(projectId: string, onProgress?: (p: SaveProgress) => void) {
  const { data: project, error } = await supabase
    .from("projects")
    .select("id, title, design, status")
    .eq("id", projectId)
    .single();
  if (error || !project) throw new Error(error?.message ?? "Book not found");
  if (!project.design) throw new Error("This book has no saved design yet.");
  const { data: rows, error: imgError } = await supabase
    .from("project_images")
    .select("id, file_name, storage_path")
    .eq("project_id", projectId)
    .order("created_at");
  if (imgError) throw new Error(imgError.message);
  const photos: StoredPhoto[] = [];
  onProgress?.({ done: 0, total: rows?.length ?? 0 });
  for (const [i, row] of (rows ?? []).entries()) {
    const { data: blob, error: dlError } = await supabase.storage.from(PHOTO_BUCKET).download(row.storage_path);
    if (dlError || !blob) throw new Error(`Could not download ${row.file_name}`);
    photos.push({ id: row.id, name: row.file_name, file: blob });
    onProgress?.({ done: i + 1, total: rows?.length ?? 0 });
  }
  // Keep whatever book is open in this browser (it moves to the list of books) before the account copy takes its place.
  await startNewDraft(projectId);
  await saveLocalDraft({
    title: project.title,
    photos,
    order: photos.map((p) => p.id),
    layouts: [],
    step: "editor",
    savedAt: new Date().toISOString(),
    studio: project.design as unknown as StudioDesign,
    // Only a draft can keep being updated; an ordered book reopens as a new copy.
    ...(project.status === "draft" ? { cloudProjectId: project.id } : {}),
  });
}

export async function renameAccountProject(projectId: string, title: string) {
  const clean = title.trim().slice(0, 120);
  if (!clean) throw new Error("Please enter a title.");
  const { error } = await supabase.from("projects").update({ title: clean }).eq("id", projectId);
  if (error) throw new Error(error.message);
}

/** Deletes a draft book, its photo rows and its private files. Ordered books are kept. */
export async function deleteAccountProject(projectId: string) {
  const { data: rows } = await supabase.from("project_images").select("storage_path, preview_path").eq("project_id", projectId);
  const paths = (rows ?? []).flatMap((r) => [r.storage_path, r.preview_path]);
  if (paths.length) await supabase.storage.from(PHOTO_BUCKET).remove(paths);
  await supabase.from("project_images").delete().eq("project_id", projectId);
  const { error } = await supabase.from("projects").delete().eq("id", projectId).eq("status", "draft");
  if (error) throw new Error(error.message);
}

/**
 * Makes an editable copy of a saved book: a new draft project with its own copies of every
 * photo file. Photo ids are re-issued, so the copied design is rewritten to point at them.
 */
export async function duplicateAccountProject(projectId: string, userId: string): Promise<string> {
  const { data: src, error } = await supabase
    .from("projects")
    .select("title, occasion, template_id, size, cover_type, page_count, design")
    .eq("id", projectId)
    .single();
  if (error || !src) throw new Error(error?.message ?? "Book not found");
  const { data: rows, error: imgError } = await supabase.from("project_images").select("*").eq("project_id", projectId);
  if (imgError) throw new Error(imgError.message);

  const idMap = new Map((rows ?? []).map((r) => [r.id, crypto.randomUUID()]));
  let designText = JSON.stringify(src.design ?? null);
  for (const [oldId, newId] of idMap) designText = designText.split(oldId).join(newId);

  const { data: copy, error: insError } = await supabase
    .from("projects")
    .insert({
      user_id: userId, title: `Copy of ${src.title}`.slice(0, 120), occasion: src.occasion, template_id: src.template_id,
      size: src.size, cover_type: src.cover_type, page_count: src.page_count, design: JSON.parse(designText) as Json,
    })
    .select("id")
    .single();
  if (insError || !copy) throw new Error(insError?.message ?? "Could not copy the book");

  try {
  for (const r of rows ?? []) {
    const newId = idMap.get(r.id)!;
    const swap = (path: string) => path.replace(`/${projectId}/`, `/${copy.id}/`).replace(r.id, newId);
    const storagePath = swap(r.storage_path), previewPath = swap(r.preview_path);
    const a = await supabase.storage.from(PHOTO_BUCKET).copy(r.storage_path, storagePath);
    const b = await supabase.storage.from(PHOTO_BUCKET).copy(r.preview_path, previewPath);
    if (a.error || b.error) throw new Error(`Could not copy ${r.file_name}`);
    const { error: rowError } = await supabase.from("project_images").insert({
      id: newId, project_id: copy.id, user_id: userId, storage_path: storagePath, preview_path: previewPath,
      file_name: r.file_name, width: r.width, height: r.height, size_bytes: r.size_bytes,
    });
    if (rowError) throw new Error(rowError.message);
  }
  } catch (err) {
    // Never leave a half-made copy behind.
    await deleteAccountProject(copy.id).catch(() => undefined);
    throw err;
  }
  return copy.id;
}
