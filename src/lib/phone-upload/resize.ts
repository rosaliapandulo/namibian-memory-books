import { PHONE_MAX_EDGE_PX, planResize } from "./session";

export const UPLOAD_JPEG_QUALITY = 0.85;

/**
 * Shrinks a photo to PHONE_MAX_EDGE_PX on its longest side and re-encodes it as JPEG, so uploads are small on a
 * slow connection. The camera's rotation is applied (imageOrientation) before the EXIF tag is dropped by re-encoding.
 */
export async function resizeForUpload(input: Blob, maxEdge = PHONE_MAX_EDGE_PX): Promise<Blob> {
  const label = input instanceof File && input.name ? input.name : "This photo";
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(input, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`${label} couldn't be read. On an iPhone, choose "Most Compatible" in Settings > Camera > Formats, or pick a JPG, PNG or WebP photo.`);
  }
  try {
    const { width, height } = planResize({ width: bitmap.width, height: bitmap.height }, maxEdge);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your phone couldn't process this photo.");
    ctx.drawImage(bitmap, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error(`${label} couldn't be prepared.`))), "image/jpeg", UPLOAD_JPEG_QUALITY),
    );
  } finally {
    bitmap.close();
  }
}
