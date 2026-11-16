/**
 * Photo borders and shapes. One list feeds the type, the pickers and the renderers (the renderers add the
 * class `studio-item-border-<id>`, defined in styles.css), so a new shape is one entry here plus its CSS.
 * Borders add a paper-coloured edge; shapes crop the photo to an outline.
 */
export const PHOTO_BORDERS = [
  { id: "none", name: "No border", kind: "border" },
  { id: "thin", name: "Thin white", kind: "border" },
  { id: "thick", name: "Thick white", kind: "border" },
  { id: "polaroid", name: "Polaroid", kind: "border" },
  { id: "rounded", name: "Rounded corners", kind: "shape" },
  { id: "circle", name: "Circle", kind: "shape" },
  { id: "arch", name: "Arch", kind: "shape" },
  { id: "diamond", name: "Diamond", kind: "shape" },
  { id: "hexagon", name: "Hexagon", kind: "shape" },
  { id: "heart", name: "Heart", kind: "shape" },
] as const;

export type PhotoBorderId = (typeof PHOTO_BORDERS)[number]["id"];

export const isPhotoBorderId = (v: unknown): v is PhotoBorderId => PHOTO_BORDERS.some((b) => b.id === v);

export const photoBorderName = (id: string | undefined) => PHOTO_BORDERS.find((b) => b.id === id)?.name ?? "No border";
