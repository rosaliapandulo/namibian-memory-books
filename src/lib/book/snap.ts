import type { CoverItem } from "./studio";

/** How close, in percent of the page, an edge or centre has to be before it snaps. */
export const SNAP_DISTANCE = 1.4;

export type Guide = { axis: "x" | "y"; pos: number };

/** The positions an item lines up with: the page centre and the edges and centre of every other item. */
function targets(others: readonly CoverItem[], axis: "x" | "y", centres: readonly number[]): number[] {
  const out = [...centres];
  for (const o of others) {
    const start = axis === "x" ? o.x : o.y;
    const size = axis === "x" ? o.w : o.h;
    out.push(start, start + size / 2, start + size);
  }
  return out;
}

/** The nearest shift (and the position it lands on) that lines one of the item's edges or its centre up with a target. */
function nearest(start: number, size: number, candidates: readonly number[]): { shift: number; pos: number } | null {
  let best: { shift: number; pos: number } | null = null;
  for (const point of [start, start + size / 2, start + size]) {
    for (const t of candidates) {
      const shift = t - point;
      if (Math.abs(shift) <= SNAP_DISTANCE && (!best || Math.abs(shift) < Math.abs(best.shift))) best = { shift, pos: t };
    }
  }
  return best;
}

/**
 * Snap a moved item to the page centre and to the edges and centres of the other items.
 * Returns the adjusted position and the guide lines to draw while the item is held.
 */
export function snapCoverItem(item: CoverItem, others: readonly CoverItem[], xCentres: readonly number[] = [50]): { x: number; y: number; guides: Guide[] } {
  const sx = nearest(item.x, item.w, targets(others, "x", xCentres));
  const sy = nearest(item.y, item.h, targets(others, "y", [50]));
  const guides: Guide[] = [];
  if (sx) guides.push({ axis: "x", pos: sx.pos });
  if (sy) guides.push({ axis: "y", pos: sy.pos });
  return { x: item.x + (sx?.shift ?? 0), y: item.y + (sy?.shift ?? 0), guides };
}
