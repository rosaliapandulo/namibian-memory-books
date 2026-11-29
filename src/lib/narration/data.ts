import type { NarrationMap, PageNarration } from "./types";

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

/** A narration entry that can be played: an audio id and a sensible length. Word timings are kept only when valid. */
export function sanitiseNarration(n: unknown): PageNarration | undefined {
  const e = n as Partial<PageNarration> | null | undefined;
  if (!e || typeof e.audioId !== "string" || !e.audioId || !isNum(e.durationMs) || e.durationMs <= 0) return undefined;
  const words = Array.isArray(e.words) && e.words.every((w) => w && isNum(w.start) && isNum(w.end) && w.end >= w.start) ? e.words.map((w) => ({ start: w.start, end: w.end })) : undefined;
  return { audioId: e.audioId, durationMs: e.durationMs, bytes: isNum(e.bytes) ? e.bytes : 0, mime: typeof e.mime === "string" ? e.mime : "audio/webm", ...(words ? { words } : {}) };
}

/** Drops entries for pages that no longer exist or that cannot be read. `issues` lists each in plain words. */
export function cleanNarration(map: NarrationMap | undefined, pageIds: readonly string[]): { narration: NarrationMap | undefined; issues: string[] } {
  if (map === undefined) return { narration: undefined, issues: [] };
  const issues: string[] = [];
  const out: NarrationMap = {};
  for (const [pageId, raw] of Object.entries(map ?? {})) {
    if (!pageIds.includes(pageId)) { issues.push("A page recording belonged to a page that is no longer in the book and was removed."); continue; }
    const clean = sanitiseNarration(raw);
    if (!clean) { issues.push("A page recording could not be read and was removed."); continue; }
    out[pageId] = clean;
  }
  return { narration: Object.keys(out).length ? out : undefined, issues };
}

/** Every audio id the book refers to. */
export const narrationAudioIds = (map: NarrationMap | undefined): string[] => Object.values(map ?? {}).map((n) => n.audioId);

/** The design with this page's narration set (or removed when `entry` is undefined). */
export function withPageNarration<T extends { narration?: NarrationMap | undefined }>(design: T, pageId: string, entry: PageNarration | undefined): T {
  const rest = { ...(design.narration ?? {}) };
  if (entry) rest[pageId] = entry; else delete rest[pageId];
  const { narration: _old, ...others } = design;
  return (Object.keys(rest).length ? { ...others, narration: rest } : others) as T;
}

/** The design without any narration: used for anything that leaves the browser (the audio never does). */
export function withoutNarration<T extends { narration?: NarrationMap | undefined }>(design: T): T {
  if (design.narration === undefined) return design;
  const { narration: _gone, ...rest } = design;
  return rest as T;
}

export const hasNarration = (map: NarrationMap | undefined): boolean => !!map && Object.keys(map).length > 0;
