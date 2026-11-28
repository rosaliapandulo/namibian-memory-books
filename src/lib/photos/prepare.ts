/**
 * Photo preparation (roadmap A2b): the real size and turn of a photo file.
 *
 * Phones store a photo "sideways" and add a note (EXIF orientation 1 to 8) saying how to turn it. Modern browsers read that
 * note when they decode a picture, so the pixels they hand back are already upright. This file reads the note with exifr
 * (loaded only when photos are added), asks the browser what it did once per session with a tiny test picture, and gives back
 * the TRUE width and height (swapped for the turned orientations 5 to 8), so print quality and layout never use a guess.
 * Nothing here ever rotates pixels a second time.
 */

export type PhotoDims = { width: number; height: number };
export type PhotoInfo = PhotoDims & {
  /** EXIF orientation 1 to 8 (1 when the file has none). */
  orientation: number;
  /** True when the picture the browser draws is already the right way up (always so for orientation 1). */
  upright: boolean;
};

/** Orientations 5 to 8 are quarter turns: the stored width is the real height. */
export const swapsAxes = (orientation: number) => orientation >= 5 && orientation <= 8;

/** Real (upright) size of a picture whose stored size is `stored`. */
export function correctedSize(stored: PhotoDims, orientation: number): PhotoDims {
  return swapsAxes(orientation) ? { width: stored.height, height: stored.width } : { width: stored.width, height: stored.height };
}

export type PrepareDeps = {
  /** EXIF orientation of the file, or undefined when it has none. */
  orientation: (file: Blob) => Promise<number | undefined>;
  /** Size of the picture as the browser decodes it (turned already when the browser does that). Null when unreadable. */
  decodedSize: (file: Blob) => Promise<PhotoDims | null>;
  /** Whether the browser turns a picture by its EXIF note when decoding. */
  browserTurns: () => Promise<boolean>;
};

/** Reads orientation and true size of one photo. Null when the browser cannot decode it. */
export async function readPhotoInfo(file: Blob, deps: PrepareDeps = defaultDeps): Promise<PhotoInfo | null> {
  const decoded = await deps.decodedSize(file);
  if (!decoded) return null;
  let orientation = 1;
  try {
    const o = await deps.orientation(file);
    if (o && o >= 1 && o <= 8) orientation = o;
  } catch { /* no readable note: treat as upright */ }
  if (orientation === 1) return { ...decoded, orientation, upright: true };
  const turned = await deps.browserTurns();
  // The browser already turned the pixels: keep its size. If it did not, only the size is corrected here.
  const size = turned ? decoded : correctedSize(decoded, orientation);
  return { ...size, orientation, upright: turned };
}

/** Builds a JPEG APP1 (EXIF) segment holding only the orientation. Used by the one-time browser check and by tests. */
export function withOrientation(jpeg: Uint8Array, orientation: number): Uint8Array {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error("Not a JPEG");
  const seg = new Uint8Array([
    0xff, 0xe1, 0x00, 0x22, // APP1, length 34
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, // big-endian TIFF header, first IFD at 8
    0x00, 0x01, // one entry
    0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, orientation & 0xff, 0x00, 0x00, // Orientation, SHORT
    0x00, 0x00, 0x00, 0x00, // no next IFD
  ]);
  const out = new Uint8Array(jpeg.length + seg.length);
  out.set(jpeg.subarray(0, 2), 0);
  out.set(seg, 2);
  out.set(jpeg.subarray(2), 2 + seg.length);
  return out;
}

let probe: Promise<boolean> | null = null;

/** Draws a 2 x 1 picture marked "turn a quarter" and checks whether the browser hands back 1 x 2. Asked once per session. */
export function browserTurnsPictures(): Promise<boolean> {
  probe ??= (async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 2; canvas.height = 1;
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9));
      if (!blob) return true;
      const bytes = withOrientation(new Uint8Array(await blob.arrayBuffer()), 6);
      const bitmap = await createImageBitmap(new Blob([bytes as BlobPart], { type: "image/jpeg" }), { imageOrientation: "from-image" });
      const turned = bitmap.height === 2 && bitmap.width === 1;
      bitmap.close();
      return turned;
    } catch {
      return true;
    }
  })();
  return probe;
}

const defaultDeps: PrepareDeps = {
  orientation: async (file) => (await import("exifr")).orientation(file),
  decodedSize: async (file) => {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const size = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return size.width > 0 && size.height > 0 ? size : null;
    } catch {
      return null;
    }
  },
  browserTurns: browserTurnsPictures,
};

const infos = new WeakMap<Blob, PhotoInfo>();

/** `readPhotoInfo` remembered per file object (a photo is read once however many panels ask). */
export async function photoInfo(file: Blob): Promise<PhotoInfo | null> {
  const known = infos.get(file);
  if (known) return known;
  const info = await readPhotoInfo(file);
  if (info) infos.set(file, info);
  return info;
}

/** The info already read for this file, if any (no work). */
export const knownPhotoInfo = (file: Blob): PhotoInfo | undefined => infos.get(file);
