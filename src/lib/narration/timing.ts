import type { NarrationWordTime } from "./types";

/**
 * Even word timing: the recording's length is shared between the words in proportion to how many
 * characters each word has. A long word gets more time than a short one. It does not listen to the
 * audio, so it drifts when the reader pauses; hand timing ("Tap to time") is a later improvement.
 */
export function evenWordTimes(words: readonly string[], durationMs: number): NarrationWordTime[] {
  if (!words.length || !(durationMs > 0)) return [];
  const weights = words.map((w) => Math.max(1, [...w].length));
  const total = weights.reduce((a, b) => a + b, 0);
  let at = 0;
  return weights.map((w, i) => {
    const start = at;
    at += (w / total) * durationMs;
    return { start: Math.round(start), end: i === weights.length - 1 ? Math.round(durationMs) : Math.round(at) };
  });
}

/** Index of the word being read at this time, or -1 before the first word or when there are no words. */
export function wordIndexAt(times: readonly NarrationWordTime[], ms: number): number {
  if (!times.length || !(ms >= times[0]!.start)) return -1;
  let lo = 0, hi = times.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (times[mid]!.start <= ms) lo = mid; else hi = mid - 1;
  }
  return lo;
}

/**
 * Hand-made timings are used when they match the number of words on the page; otherwise the even
 * timing is used, so a page edited after recording never points at the wrong word.
 */
export function timesFor(words: readonly string[], durationMs: number, saved?: readonly NarrationWordTime[]): NarrationWordTime[] {
  return saved && saved.length === words.length ? [...saved] : evenWordTimes(words, durationMs);
}
