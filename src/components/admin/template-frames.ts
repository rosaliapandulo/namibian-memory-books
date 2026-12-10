import { getLayout } from "@/lib/book/layouts";
import { clampPhotoFrame } from "@/lib/book/studio";
import type { BookPageData, PhotoFrame } from "@/lib/book/types";

export type TemplateFrames = Readonly<Record<string, PhotoFrame>>;

/** The source template and page order are fixed in this demo. Both kinds of sample pages receive fresh renderer UUIDs. */
export function templatePageId(baseId: string, index: number): string {
  return JSON.stringify([baseId, index + 1]);
}

export function templateFrameId(page: BookPageData, slot: number): string {
  return JSON.stringify([page.id, page.layoutId, slot]);
}

export function templateBaseFrame(page: BookPageData, index: number): PhotoFrame | undefined {
  const slot = page.slots[index];
  if (slot?.hidden) return undefined;
  const rect = getLayout(page.layoutId).slots[index];
  return slot?.frame ?? (rect ? { ...rect, rotation: 0, layer: index } : undefined);
}

export function applyTemplateFrames(page: BookPageData, frames: TemplateFrames): BookPageData {
  return { ...page, slots: page.slots.map((slot, index) => {
    const frame = frames[templateFrameId(page, index)];
    return frame && templateBaseFrame(page, index) ? { ...slot, frame } : slot;
  }) };
}

export function constrainTemplateFrame(frame: PhotoFrame, guides = false): PhotoFrame {
  if (!guides) return clampPhotoFrame(frame);
  const snap = (value: number, size: number) => {
    const points = [5, (100 - size) / 2, 95 - size];
    return points.find((point) => point >= 0 && Math.abs(point - value) <= 1.5) ?? value;
  };
  return clampPhotoFrame({ ...frame, x: snap(frame.x, frame.w), y: snap(frame.y, frame.h) });
}

export function readTemplateFrames(value: unknown): TemplateFrames {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const entries: [string, PhotoFrame][] = [];
  for (const [key, frame] of Object.entries(value).slice(0, 500)) {
    if (!key.startsWith("[") || !frame || typeof frame !== "object") continue;
    const { x, y, w, h, rotation, layer, border } = frame as PhotoFrame;
    if (![x, y, w, h, rotation].every(Number.isFinite)) continue;
    entries.push([key, constrainTemplateFrame({ x, y, w, h, rotation,
      ...(Number.isFinite(layer) ? { layer } : {}),
      ...(typeof border === "string" ? { border } : {}),
    })]);
  }
  return Object.fromEntries(entries);
}
