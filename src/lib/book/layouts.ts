import type { LayoutDef, LayoutId, Rect } from "./types";

export const LAYOUT_CATEGORIES = ["1 Photo", "2 Photos", "3 Photos", "4 Photos", "5+ Photos", "With Text", "Creative Designs", "Collages", "Yearbook", "Photo and Caption", "Full-page Photo", "Full-page Text"] as const;
export type LayoutCategory = (typeof LAYOUT_CATEGORIES)[number];
const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const grid = (columns: number, rows: number, height = 88): Rect[] => {
  const gap = 3;
  const w = (88 - gap * (columns - 1)) / columns;
  const h = (height - gap * (rows - 1)) / rows;
  return Array.from({ length: columns * rows }, (_, i) => rect(6 + (i % columns) * (w + gap), 6 + Math.floor(i / columns) * (h + gap), w, h));
};
const caption = { ...rect(6, 82, 88, 12), align: "center" as const };
const arrangement = (id: LayoutId, name: string, slots: Rect[], categories: string[] = [], text?: LayoutDef["text"]): LayoutDef => ({ id, name, slots, categories, compatibility: "page", margin: id === "full" ? 0 : 6, spacing: 3, ...(text ? { text } : {}) });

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
  arrangement("one-centered", "Centred photograph", [rect(10, 18, 80, 64)]),
  arrangement("one-whitespace", "Quiet memory", [rect(26, 26, 48, 48)], ["Creative Designs"]),
  arrangement("one-story", "Photograph and story", [rect(6, 6, 88, 48)], [], { ...rect(10, 60, 80, 34), align: "left" }),
  arrangement("one-title", "Title and photograph", [rect(12, 28, 76, 66)], [], { ...rect(12, 6, 76, 18), align: "center" }),
  arrangement("quote-photo", "Quote beside photograph", [rect(6, 6, 48, 88)], ["Creative Designs"], { ...rect(60, 20, 34, 60), align: "center" }),
  arrangement("two-small", "Two keepsakes", [rect(18, 30, 30, 40), rect(52, 30, 30, 40)]),
  arrangement("two-feature", "Large and small", [rect(6, 6, 60, 88), rect(70, 54, 24, 40)], ["Creative Designs"]),
  arrangement("two-mixed", "Portrait and landscape", [rect(6, 6, 38, 88), rect(48, 28, 46, 44)]),
  arrangement("two-frames", "Two different frames", [rect(10, 10, 46, 58), rect(60, 40, 30, 46)], ["Creative Designs"]),
  arrangement("two-caption", "Pair with caption", [rect(6, 6, 42.5, 72), rect(51.5, 6, 42.5, 72)], [], caption),
  arrangement("two-creative", "Offset pair", [rect(6, 6, 52, 42), rect(42, 52, 52, 42)], ["Creative Designs"]),
  arrangement("three-row", "Three across", grid(3, 1)),
  arrangement("three-stack", "Three stacked", grid(1, 3)),
  arrangement("three-asymmetric", "Three moments", [rect(6, 6, 50, 42), rect(60, 6, 34, 88), rect(6, 52, 50, 42)], ["Creative Designs"]),
  arrangement("three-main", "Main and supporting", [rect(6, 6, 88, 54), rect(6, 64, 42.5, 30), rect(51.5, 64, 42.5, 30)]),
  arrangement("three-caption", "Trio with caption", grid(3, 1, 72), [], caption),
  arrangement("four-row", "Four across", grid(4, 1)),
  arrangement("four-stack", "Four stacked", grid(1, 4)),
  arrangement("four-feature", "Feature and three", [rect(6, 6, 58, 88), ...[6, 36.3, 66.6].map(y => rect(68, y, 26, 27.4))]),
  arrangement("four-mixed", "Four different frames", [rect(6, 6, 54, 50), rect(64, 6, 30, 30), rect(6, 60, 32, 34), rect(42, 60, 52, 34)], ["Creative Designs", "Collages"]),
  arrangement("four-caption", "Four with caption", grid(2, 2, 72), [], caption),
  arrangement("five-collage", "Five-photo collage", [rect(6, 6, 54, 54), rect(64, 6, 30, 25), rect(64, 35, 30, 25), rect(6, 64, 42.5, 30), rect(51.5, 64, 42.5, 30)], ["Collages"]),
  arrangement("six-grid", "Six-photo grid", grid(3, 2), ["Collages"]),
  arrangement("nine-grid", "Nine-photo grid", grid(3, 3), ["Collages", "Yearbook"]),
  arrangement("mixed-collage", "Mixed-size collage", [rect(6, 6, 42, 54), rect(52, 6, 42, 25), rect(52, 35, 42, 25), ...[6, 36.3, 66.6].map(x => rect(x, 64, 27.4, 30))], ["Collages", "Creative Designs"]),
  arrangement("magazine", "Magazine memories", [rect(6, 6, 54, 44), rect(64, 6, 30, 44), ...[6, 36.3, 66.6].map(x => rect(x, 54, 27.4, 24))], ["Creative Designs", "Collages"], caption),
  arrangement("timeline", "Memory timeline", [rect(6, 6, 34, 24), rect(60, 6, 34, 24), rect(6, 34, 34, 24), rect(60, 34, 34, 24), rect(6, 62, 34, 32)], ["Creative Designs"], { ...rect(44, 62, 50, 32), align: "left" }),
  arrangement("travel-collage", "Travel journal", [rect(6, 6, 88, 36), ...[6, 51.5].flatMap(x => [46, 64].map(y => rect(x, y, 42.5, 14)))], ["Collages", "Creative Designs"], caption),
  arrangement("family-collage", "Family collection", [rect(6, 6, 88, 48), ...[6, 28.75, 51.5, 74.25].map(x => rect(x, 58, 19.75, 20))], ["Collages"], caption),
  arrangement("yearbook", "Yearbook portraits", grid(4, 3, 72), ["Yearbook"], caption),
  arrangement("multi-story", "Photographs and description", grid(2, 1, 48), [], { ...rect(6, 60, 88, 34), align: "left" }),
  arrangement("memory-details", "Date, place and memory", [rect(6, 6, 56, 88)], [], { ...rect(68, 8, 26, 84), align: "left" }),
  arrangement("title-page", "Title page", [], [], { ...rect(12, 14, 76, 30), align: "center" }),
  arrangement("full-text", "Full-page story", [], [], { ...rect(8, 8, 84, 84), align: "left" }),
];

export function getLayoutCategories(layout: LayoutDef): LayoutCategory[] {
  const count = layout.slots.length;
  const categories: LayoutCategory[] = count ? [count === 1 ? "1 Photo" : count === 2 ? "2 Photos" : count === 3 ? "3 Photos" : count === 4 ? "4 Photos" : "5+ Photos"] : ["Full-page Text"];
  if (layout.text) categories.push("With Text");
  if (layout.text && count) categories.push("Photo and Caption");
  if (layout.id === "full") categories.push("Full-page Photo");
  for (const category of LAYOUT_CATEGORIES) if (layout.categories?.includes(category) && !categories.includes(category)) categories.push(category);
  return categories;
}

export function getLayout(id: LayoutId | string): LayoutDef {
  const layout = LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
  if (!layout) throw new Error("No book layouts are available.");
  return layout;
}
