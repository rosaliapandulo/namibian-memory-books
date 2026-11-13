// Saves the browser draft to the signed-in customer's account so it can be
// ordered: one `projects` row (design JSON) plus `project_images` rows and
// private files in the `photos` bucket. Photo ids are kept, so the saved
// design keeps pointing at the same images.
import type { Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { MAX_PAGES, MIN_PAGES, PAGE_STEP, type CoverId, type SizeId } from "@/lib/catalog";
import { uploadPhoto } from "@/lib/photos";
import type { StudioDesign } from "./studio";

/** The editor lays out square pages, so only square sizes can be ordered from it. */
export const STUDIO_ORDER_SIZES: SizeId[] = ["square-20", "square-30"];

/**
 * Printed page count for a design: interior pages rounded up to the next
 * allowed step (unused pages print blank). Null when the book is too long.
 */
export function printedPageCount(interiorPages: number): number | null {
  if (interiorPages > MAX_PAGES) return null;
  const pages = Math.max(MIN_PAGES, interiorPages);
  return MIN_PAGES + Math.ceil((pages - MIN_PAGES) / PAGE_STEP) * PAGE_STEP;
}

export type OrderOptions = { size: SizeId; cover: CoverId; pages: number };

export type SaveProgress = { done: number; total: number };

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
    design: design as unknown as Json,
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
    .select("id")
    .eq("project_id", projectId);
  if (listError) throw new Error(listError.message);
  const uploaded = new Set((existing ?? []).map((i) => i.id));
  const pending = photos.filter((p) => !uploaded.has(p.id));
  args.onProgress?.({ done: 0, total: pending.length });
  for (const [i, photo] of pending.entries()) {
    await uploadPhoto(photo.file, userId, projectId, photo.id);
    args.onProgress?.({ done: i + 1, total: pending.length });
  }
  return projectId;
}
