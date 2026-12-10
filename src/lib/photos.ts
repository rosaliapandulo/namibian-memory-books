import { localUuid } from "@/lib/local-uuid";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const PHOTO_BUCKET = "photos";
export const PROOF_BUCKET = "payment-proofs";
export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/heic,image/heif";
export const MAX_UPLOAD_BYTES = 30 * 1024 * 1024;
/** Shorter side below this prints soft on a 20 cm page (≈150 dpi). */
export const LOW_RES_PX = 1200;
/** Minimum shorter side for ≈150 dpi, by page width in cm (a full-page photo). */
export function lowResThresholdPx(pageWidthCm = 20): number {
  return Math.round((pageWidthCm / 2.54) * 150 / 10) * 10;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  storage_path: string;
  preview_path: string;
  file_name: string;
  width: number;
  height: number;
  size_bytes: number;
  created_at: string;
}

async function makePreview(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(
      `${file.name} couldn't be read. Please upload JPG, PNG or WebP photos (on iPhone, choose "Most Compatible").`,
    );
  }
  const { width, height } = bitmap;
  const max = 1400;
  const scale = Math.min(1, max / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser couldn't process this image.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Preview failed"))),
      "image/jpeg",
      0.82,
    ),
  );
  return { blob, width, height };
}

/** Uploads the original (for printing) and a light preview (for the editor). */
export async function uploadPhoto(
  file: File,
  userId: string,
  projectId: string,
  id: string = localUuid(),
) {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error(`${file.name} is larger than 30 MB.`);
  const { blob, width, height } = await makePreview(file);
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const base = `${userId}/${projectId}/${id}`;
  const storagePath = `${base}.${ext}`;
  const previewPath = `${base}.preview.jpg`;

  const orig = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(storagePath, file, { contentType: file.type || "image/jpeg", upsert: false });
  if (orig.error) throw new Error(`Upload failed for ${file.name}: ${orig.error.message}`);
  const prev = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(previewPath, blob, { contentType: "image/jpeg", upsert: false });
  if (prev.error) throw new Error(`Upload failed for ${file.name}: ${prev.error.message}`);

  const { data, error } = await supabase
    .from("project_images")
    .insert({
      id,
      project_id: projectId,
      user_id: userId,
      storage_path: storagePath,
      preview_path: previewPath,
      file_name: file.name.slice(0, 200),
      width,
      height,
      size_bytes: file.size,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ProjectImage;
}

export async function deletePhoto(
  image: Pick<ProjectImage, "id" | "storage_path" | "preview_path">,
) {
  const { error } = await supabase.from("project_images").delete().eq("id", image.id);
  if (error) throw new Error(error.message);
  await supabase.storage.from(PHOTO_BUCKET).remove([image.storage_path, image.preview_path]);
}

/** Batched, cached signed URLs for private files. */
export function useSignedUrls(bucket: string, paths: string[]) {
  const sorted = [...new Set(paths)].sort();
  return useQuery({
    queryKey: ["signed-urls", bucket, sorted],
    enabled: sorted.length > 0,
    staleTime: 45 * 60_000,
    queryFn: async () => {
      const map: Record<string, string> = {};
      for (let i = 0; i < sorted.length; i += 100) {
        const chunk = sorted.slice(i, i + 100);
        const { data, error } = await supabase.storage.from(bucket).createSignedUrls(chunk, 3600);
        if (error) throw error;
        for (const item of data ?? [])
          if (item.path && item.signedUrl) map[item.path] = item.signedUrl;
      }
      return map;
    },
  });
}

export function isLowRes(img: { width: number; height: number }, pageWidthCm = 20) {
  const short = Math.min(img.width, img.height);
  return short > 0 && short < Math.max(LOW_RES_PX, lowResThresholdPx(pageWidthCm));
}
