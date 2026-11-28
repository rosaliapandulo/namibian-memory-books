/**
 * Pure helpers for the reorderable tool rail (slice S3). No React, no browser, no storage.
 * The saved order is a plain list of tab ids. It is only ever a wish: it is applied on top of the
 * default list, so an unknown id is ignored, a new tab is appended and a missing one comes back.
 * A tab can never be lost, whatever is stored.
 */

/** Pointer movement (px) before a press turns into a drag, so taps and scrolls still work. */
export const DRAG_THRESHOLD_PX = 6;

const asIds = (x: unknown): string[] => (Array.isArray(x) ? x.filter((s): s is string => typeof s === "string") : []);

/** The default list with the saved order applied. Always a permutation of `defaults`. */
export function applyOrder(defaults: readonly string[], saved: unknown): string[] {
  const known = new Set(defaults);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of asIds(saved)) {
    if (known.has(id) && !seen.has(id)) { seen.add(id); out.push(id); }
  }
  for (const id of defaults) if (!seen.has(id)) { seen.add(id); out.push(id); }
  return out;
}

/** Orders the ids of one group (for example the tabs under More) by the full order. */
export function inOrder(order: readonly string[], groupIds: readonly string[]): string[] {
  const g = new Set(groupIds);
  const out = order.filter((id) => g.has(id));
  for (const id of groupIds) if (!out.includes(id)) out.push(id);
  return out;
}

/** Moves one tab to a new place inside its group. Tabs of other groups keep their places. */
export function moveToIndex(order: readonly string[], groupIds: readonly string[], id: string, index: number): string[] {
  const group = inOrder(order, groupIds);
  const from = group.indexOf(id);
  if (from < 0) return [...order];
  const to = Math.max(0, Math.min(group.length - 1, Math.trunc(Number.isFinite(index) ? index : from)));
  if (to === from) return [...order];
  group.splice(from, 1);
  group.splice(to, 0, id);
  const g = new Set(groupIds);
  let n = 0;
  return order.map((x) => (g.has(x) ? group[n++]! : x));
}

/** One step earlier (-1) or later (+1) inside the group. At either end nothing changes. */
export const moveBy = (order: readonly string[], groupIds: readonly string[], id: string, delta: number): string[] =>
  moveToIndex(order, groupIds, id, inOrder(order, groupIds).indexOf(id) + delta);

export function positionIn(order: readonly string[], groupIds: readonly string[], id: string): { index: number; total: number } {
  const group = inOrder(order, groupIds);
  return { index: group.indexOf(id), total: group.length };
}

/** What to store: nothing at all when the order is the default, so "reset" and "never changed" look the same. */
export function toStored(order: readonly string[], defaults: readonly string[]): string[] {
  return order.length === defaults.length && order.every((id, i) => id === defaults[i]) ? [] : [...order];
}

/** True once the pointer has moved far enough to count as a drag. */
export const passedThreshold = (dx: number, dy: number, limit = DRAG_THRESHOLD_PX): boolean => Math.hypot(dx, dy) >= limit;

/** Which slot a dragged tab lands in: the one whose centre is nearest. `centres` are the group's tabs in order. */
export function nearestSlot(centres: readonly number[], centre: number): number {
  let best = 0;
  let bestDist = Infinity;
  centres.forEach((c, i) => {
    const d = Math.abs(c - centre);
    if (d < bestDist) { best = i; bestDist = d; }
  });
  return best;
}

/** The spoken result of a move. Position is 1-based. */
export function moveMessage(label: string, index: number, total: number): string {
  return `Moved ${label} to position ${index + 1} of ${total}`;
}

export function edgeMessage(label: string, index: number): string {
  return `${label} is already ${index === 0 ? "first" : "last"}`;
}
