import type { NarrationMap } from "./types";

/** One page may be read for at most 3 minutes. */
export const MAX_PAGE_NARRATION_MS = 3 * 60 * 1000;
/** All the recordings of one book together stay under 40 MB. */
export const MAX_BOOK_NARRATION_BYTES = 40 * 1024 * 1024;

export const PAGE_TOO_LONG_MESSAGE = "Each page can be read for up to 3 minutes. Recording stopped at the limit. Split the story over more pages for a longer reading.";
export const BOOK_TOO_BIG_MESSAGE = "The recordings in this book are about as big as one book can hold (40 MB). Delete or shorten a page recording, then try again.";

export const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/** Bytes used by the book's recordings, leaving out the page that is being replaced. */
export function narrationBytes(map: NarrationMap | undefined, exceptPageId?: string): number {
  return Object.entries(map ?? {}).reduce((sum, [id, n]) => (id === exceptPageId ? sum : sum + n.bytes), 0);
}

export type LimitCheck = { ok: true } | { ok: false; message: string };

/** Can this recording be added to the page? Plain message when not. */
export function checkNarrationLimits(map: NarrationMap | undefined, pageId: string, clip: { durationMs: number; bytes: number }): LimitCheck {
  if (clip.durationMs > MAX_PAGE_NARRATION_MS + 500) return { ok: false, message: PAGE_TOO_LONG_MESSAGE };
  if (narrationBytes(map, pageId) + clip.bytes > MAX_BOOK_NARRATION_BYTES) return { ok: false, message: BOOK_TOO_BIG_MESSAGE };
  return { ok: true };
}
