/**
 * Pure helpers for pins, recents, collapsed sections and hints (slice S2).
 * They take plain data and return new data, so they are easy to test and never touch storage.
 * Every helper copes with damaged input: a list that is not a list counts as empty.
 */

export const RECENTS_SHOWN = 12;
export const RECENTS_STORED = 24;
export const PINS_MAX = 60;

const list = (x: unknown): string[] => (Array.isArray(x) ? x.filter((s): s is string => typeof s === "string" && s.length > 0) : []);
const own = (m: unknown, k: string): unknown => (m && typeof m === "object" && Object.prototype.hasOwnProperty.call(m, k) ? (m as Record<string, unknown>)[k] : undefined);

/** Puts an item at the front, removes any older copy, keeps at most RECENTS_STORED. */
export function pushRecent(current: unknown, id: string): string[] {
  if (!id) return list(current).slice(0, RECENTS_STORED);
  return [id, ...list(current).filter((x) => x !== id)].slice(0, RECENTS_STORED);
}

/** What the Recent row shows: the newest RECENTS_SHOWN, optionally only items that still exist. */
export function recentsShown(current: unknown, exists?: (id: string) => boolean): string[] {
  const all = list(current);
  return (exists ? all.filter(exists) : all).slice(0, RECENTS_SHOWN);
}

/** Pins or unpins. A new pin goes to the end so the row keeps the order the person chose. */
export function togglePin(current: unknown, id: string): string[] {
  const cur = list(current);
  if (!id) return cur;
  if (cur.includes(id)) return cur.filter((x) => x !== id);
  return [...cur, id].slice(-PINS_MAX);
}

export const isPinned = (current: unknown, id: string): boolean => list(current).includes(id);

function copyLists(records: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!records || typeof records !== "object" || Array.isArray(records)) return out;
  for (const k of Object.keys(records)) out[k] = list((records as Record<string, unknown>)[k]);
  return out;
}

/** The whole map with one kind's recents updated. Other kinds are kept as they were. */
export function recordsWithRecent(records: unknown, kind: string, id: string): Record<string, string[]> {
  return { ...copyLists(records), [kind]: pushRecent(own(records, kind), id) };
}

export function recordsWithPinToggled(records: unknown, kind: string, id: string): Record<string, string[]> {
  return { ...copyLists(records), [kind]: togglePin(own(records, kind), id) };
}

export const listFor = (records: unknown, kind: string): string[] => list(own(records, kind));

/** Sections are open unless the person closed them. */
export function isCollapsed(map: unknown, id: string): boolean {
  return own(map, id) === true;
}

/** Stores only the closed ones: opening a section removes its entry, which keeps the file small. */
export function withCollapsed(map: unknown, id: string, closed: boolean): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (map && typeof map === "object" && !Array.isArray(map)) {
    for (const k of Object.keys(map)) if ((map as Record<string, unknown>)[k] === true && k !== id) out[k] = true;
  }
  if (closed && id) out[id] = true;
  return out;
}

/** A hint shows unless hints are off globally or this one was dismissed. */
export function isHintVisible(hintsOff: unknown, dismissed: unknown, id: string): boolean {
  return hintsOff !== true && !list(dismissed).includes(id);
}

export function dismissHint(dismissed: unknown, id: string): string[] {
  const cur = list(dismissed);
  return !id || cur.includes(id) ? cur : [...cur, id];
}
