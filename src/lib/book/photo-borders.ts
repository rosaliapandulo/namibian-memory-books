/**
 * Photo frames. One list feeds the type, the pickers and the renderers (the renderers add the
 * class `studio-item-border-<id>`, defined in styles.css), so a new frame is one entry here plus its CSS.
 * Saved books keep the stored id forever: never rename or remove an id, only add new ones.
 *
 * Groups: `preset` are the four purpose-driven frames shown first, `classic` are the plain older borders,
 * `more` are the older outline shapes, kept under a "More shapes" fold.
 * Borders add a paper-coloured edge; shapes crop the photo to an outline.
 */
export const PHOTO_BORDERS = [
  { id: "mat", name: "Gallery mat", kind: "border", group: "preset", description: "A wide white mat so the photo has room to breathe." },
  { id: "instant", name: "Instant print", kind: "border", group: "preset", description: "A white print with a deeper bottom edge, like an instant photo." },
  { id: "line", name: "Minimal line", kind: "border", group: "preset", description: "A fine dark line around the photo. Quiet and tidy." },
  { id: "soft", name: "Soft rounded", kind: "shape", group: "preset", description: "Gently rounded corners that scale with the photo." },
  { id: "none", name: "No border", kind: "border", group: "classic", description: "The photo with no frame." },
  { id: "thin", name: "Thin white", kind: "border", group: "classic", description: "A thin white edge." },
  { id: "thick", name: "Thick white", kind: "border", group: "classic", description: "A thick white edge." },
  { id: "polaroid", name: "Polaroid", kind: "border", group: "classic", description: "A white edge with a deeper bottom." },
  { id: "rounded", name: "Rounded corners", kind: "shape", group: "more", description: "Rounded corners." },
  { id: "circle", name: "Circle", kind: "shape", group: "more", description: "Crops the photo to a circle." },
  { id: "arch", name: "Arch", kind: "shape", group: "more", description: "Crops the photo to an arch." },
  { id: "diamond", name: "Diamond", kind: "shape", group: "more", description: "Crops the photo to a diamond." },
  { id: "hexagon", name: "Hexagon", kind: "shape", group: "more", description: "Crops the photo to a hexagon." },
  { id: "heart", name: "Heart", kind: "shape", group: "more", description: "Crops the photo to a heart." },
] as const;

export const PHOTO_BORDER_GROUPS = [
  { id: "preset", label: "Frames" },
  { id: "classic", label: "Plain borders" },
  { id: "more", label: "More shapes" },
] as const;

export type PhotoBorderId = (typeof PHOTO_BORDERS)[number]["id"];
export type PhotoBorderGroupId = (typeof PHOTO_BORDER_GROUPS)[number]["id"];

export const isPhotoBorderId = (v: unknown): v is PhotoBorderId => PHOTO_BORDERS.some((b) => b.id === v);

export const photoBorderName = (id: string | undefined) => PHOTO_BORDERS.find((b) => b.id === id)?.name ?? "No border";

export const photoBordersIn = (group: PhotoBorderGroupId) => PHOTO_BORDERS.filter((b) => b.group === group);
