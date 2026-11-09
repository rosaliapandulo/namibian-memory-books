import type { LayoutDef, LayoutId } from "./types";

// Rectangles are percentages of the trimmed page. A 6% outer margin keeps
// content clear of the trim; print bleed will be added at PDF export time.
export const LAYOUTS: LayoutDef[] = [
  { id: "full", name: "Full bleed", slots: [{ x: 0, y: 0, w: 100, h: 100 }] },
  {
    id: "full-caption",
    name: "Photo + caption",
    slots: [{ x: 6, y: 6, w: 88, h: 72 }],
    text: { x: 6, y: 82, w: 88, h: 12, align: "center" },
  },
  {
    id: "framed",
    name: "Framed",
    slots: [{ x: 14, y: 12, w: 72, h: 66 }],
    text: { x: 14, y: 82, w: 72, h: 10, align: "center" },
  },
  {
    id: "two-columns",
    name: "Two side by side",
    slots: [
      { x: 6, y: 6, w: 42.5, h: 88 },
      { x: 51.5, y: 6, w: 42.5, h: 88 },
    ],
  },
  {
    id: "two-rows",
    name: "Two stacked",
    slots: [
      { x: 6, y: 6, w: 88, h: 42.5 },
      { x: 6, y: 51.5, w: 88, h: 42.5 },
    ],
  },
  {
    id: "feature-left",
    name: "Feature + two",
    slots: [
      { x: 6, y: 6, w: 54, h: 88 },
      { x: 63, y: 6, w: 31, h: 42.5 },
      { x: 63, y: 51.5, w: 31, h: 42.5 },
    ],
  },
  {
    id: "grid-4",
    name: "Grid of four",
    slots: [
      { x: 6, y: 6, w: 42.5, h: 42.5 },
      { x: 51.5, y: 6, w: 42.5, h: 42.5 },
      { x: 6, y: 51.5, w: 42.5, h: 42.5 },
      { x: 51.5, y: 51.5, w: 42.5, h: 42.5 },
    ],
  },
  {
    id: "text",
    name: "Words only",
    slots: [],
    text: { x: 14, y: 30, w: 72, h: 40, align: "center" },
  },
];

export function getLayout(id: LayoutId | string): LayoutDef {
  const layout = LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
  if (!layout) throw new Error("No book layouts are available.");
  return layout;
}
