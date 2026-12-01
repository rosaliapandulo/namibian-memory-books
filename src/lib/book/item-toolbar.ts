/**
 * Where the quick toolbar of a selected free item (clip art, text, free photo) goes.
 * All numbers are screen pixels. The toolbar sits below the item, centred, and moves above when there is no room, so it
 * stays clear of the corner handles; as a last resort it sits just inside the bottom edge. It never leaves `area`.
 */
export type Box = { left: number; top: number; width: number; height: number };
export type ToolbarPlace = { left: number; top: number; side: "below" | "above" | "over" };

const EDGE = 4;

export function placeToolbar({ item, bar, area, gapBelow, gapAbove }: {
  item: Box; bar: { width: number; height: number }; area: Box;
  /** Space kept between the item and the toolbar (more than the handles reach out). */
  gapBelow: number; gapAbove: number;
}): ToolbarPlace | null {
  const areaRight = area.left + area.width, areaBottom = area.top + area.height;
  const seen = item.left < areaRight && item.left + item.width > area.left && item.top < areaBottom && item.top + item.height > area.top;
  if (!seen) return null;
  const maxLeft = Math.max(area.left + EDGE, areaRight - bar.width - EDGE);
  const left = Math.min(maxLeft, Math.max(area.left + EDGE, item.left + item.width / 2 - bar.width / 2));
  const below = item.top + item.height + gapBelow;
  if (below + bar.height <= areaBottom - EDGE) return { left, top: below, side: "below" };
  const above = item.top - gapAbove - bar.height;
  if (above >= area.top + EDGE) return { left, top: above, side: "above" };
  const top = Math.min(areaBottom - bar.height - EDGE, Math.max(area.top + EDGE, item.top + item.height - bar.height - 6));
  return { left, top, side: "over" };
}
