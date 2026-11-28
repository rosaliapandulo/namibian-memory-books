import { useEffect, useState } from "react";
import { knownPhotoInfo, photoInfo } from "./prepare";

export type PhotoPixelSizes = Record<string, { width: number; height: number }>;

const known = new Map<string, { width: number; height: number }>();

/** Reads a picture's real pixel size (as the browser shows it, so a turned phone photo is the right way round). One decode, released at once. */
export function readPixelSize(url: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    const done = (v: { width: number; height: number } | null) => { img.onload = null; img.onerror = null; img.src = ""; resolve(v); };
    img.onload = () => done(img.naturalWidth > 0 ? { width: img.naturalWidth, height: img.naturalHeight } : null);
    img.onerror = () => done(null);
    img.src = url;
  });
}

type SizedPhoto = { id: string; url: string; file?: Blob | undefined };

/** One path for a photo's true size: the file when we have it (orientation read, see prepare.ts), else the picture as the browser shows it. */
async function readSizeOf(p: SizedPhoto): Promise<{ width: number; height: number } | null> {
  if (p.file) {
    const info = await photoInfo(p.file);
    if (info) return { width: info.width, height: info.height };
  }
  return readPixelSize(p.url);
}

/** True size of every listed photo, reading the ones not known yet one at a time. Photos that cannot be read are left out. */
export async function loadPhotoSizes(photos: SizedPhoto[], signal?: AbortSignal): Promise<PhotoPixelSizes> {
  const out: PhotoPixelSizes = {};
  for (const p of photos) {
    if (signal?.aborted) break;
    let size = known.get(p.url);
    if (!size) { const read = await readSizeOf(p); if (read) { known.set(p.url, read); size = read; } }
    if (size) out[p.id] = size;
  }
  return out;
}

/**
 * The real pixel size of each photo, read one at a time after the editor has drawn (so a book of 100 large photos is never decoded all at once).
 * Photos not read yet are simply missing from the result; callers treat a missing size as "not known".
 */
export function usePhotoSizes(photos: SizedPhoto[]): PhotoPixelSizes {
  const [sizes, setSizes] = useState<PhotoPixelSizes>(() => Object.fromEntries(photos.flatMap((p) => (known.has(p.url) ? [[p.id, known.get(p.url)!] as const] : []))));
  const key = photos.map((p) => `${p.id}|${p.url}`).join(",");
  useEffect(() => {
    let cancelled = false;
    const todo = photos.filter((p) => !known.has(p.url));
    const fill = () => setSizes(Object.fromEntries(photos.flatMap((p) => (known.has(p.url) ? [[p.id, known.get(p.url)!] as const] : []))));
    fill();
    (async () => {
      for (const p of todo) {
        if (cancelled) return;
        const size = await readSizeOf(p);
        if (size) known.set(p.url, size);
        if (!cancelled && size) fill();
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return sizes;
}

/** Real pixel size of an original photo file (turned the right way round), or null when the browser cannot read it. */
export async function readFileSize(file: Blob): Promise<{ width: number; height: number } | null> {
  const info = await photoInfo(file);
  return info ? { width: info.width, height: info.height } : null;
}

const fileSize = (file: Blob) => { const i = knownPhotoInfo(file); return i ? { width: i.width, height: i.height } : undefined; };

/**
 * Pixel sizes of the photos that are actually used in the book, read from the original files, one at a time, only while `enabled`
 * (the order dialog is open). `pending` is how many are still being read.
 */
export function useFileSizes(photos: { id: string; file: Blob }[], wanted: Set<string>, enabled: boolean): { sizes: PhotoPixelSizes; pending: number } {
  const [sizes, setSizes] = useState<PhotoPixelSizes>({});
  const [pending, setPending] = useState(0);
  const key = enabled ? photos.filter((p) => wanted.has(p.id)).map((p) => p.id).join(",") : "";
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const todo = photos.filter((p) => wanted.has(p.id));
    const have = () => Object.fromEntries(todo.flatMap((p) => { const s = fileSize(p.file); return s ? [[p.id, s] as const] : []; }));
    setSizes(have());
    setPending(todo.filter((p) => !knownPhotoInfo(p.file)).length);
    (async () => {
      for (const p of todo) {
        if (cancelled) return;
        if (!knownPhotoInfo(p.file)) {
          await readFileSize(p.file);
          if (cancelled) return;
          setSizes(have());
          setPending(todo.filter((q) => !knownPhotoInfo(q.file)).length);
        }
      }
      if (!cancelled) setPending(0);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);
  return { sizes, pending };
}
