/**
 * The sample pictures that template previews use, and which six each template shows (the first is the cover).
 * Pictures live in public/samples (credits in public/samples/CREDITS.md). Every picture also has a 640 px wide copy in
 * public/samples/thumb, which the gallery cards use so the page stays light; the full file is used where a page is shown large.
 */
export const SAMPLE_PHOTOS = {
  // Real photographs (Unsplash licence), 1400 px wide JPEG.
  dunes: [1400, 933],
  deadvlei: [1400, 933],
  "etosha-elephants": [1400, 935],
  "zebra-waterhole": [1400, 837],
  "dune-hikers": [1400, 933],
  "wedding-sunset": [1400, 933],
  "wedding-field": [1400, 933],
  "baby-foot": [1400, 934],
  "baby-feet-held": [1400, 933],
  // AI-generated pictures, WebP.
  "hero-album": [1376, 768],
  family: [1264, 848],
  wedding: [1264, 848],
  birthday: [1264, 848],
  graduation: [1264, 848],
  baby: [1264, 848],
  travel: [1264, 848],
  memorial: [1264, 848],
  calendars: [1264, 848],
  "prints-and-boxes": [1264, 848],
  "adult-birthday-friends": [1264, 848],
  "graduation-cap-toss": [1264, 848],
  "older-couple": [1264, 848],
  "toddler-first-steps": [1264, 848],
  "red-dune-crest-sunrise": [1264, 848],
  "walvis-bay-coast": [1264, 848],
  welwitschia: [1264, 848],
  "zambezi-baobab": [1264, 848],
  spitzkoppe: [1264, 848],
  "fish-river-canyon": [1264, 848],
  kolmanskop: [1264, 848],
  "skeleton-coast": [1264, 848],
  swakopmund: [1264, 848],
} as const;
export type SamplePhoto = keyof typeof SAMPLE_PHOTOS;

const JPEG: readonly string[] = [
  "dunes",
  "deadvlei",
  "etosha-elephants",
  "zebra-waterhole",
  "dune-hikers",
  "wedding-sunset",
  "wedding-field",
  "baby-foot",
  "baby-feet-held",
];
const PLACES: readonly string[] = [
  "spitzkoppe",
  "fish-river-canyon",
  "kolmanskop",
  "skeleton-coast",
  "swakopmund",
];
const folder = (key: string) => (PLACES.includes(key) ? "places/" : "");
/** The full-size file, for pages shown large. */
export const photoUrl = (key: string) =>
  `/samples/${folder(key)}${key}.${JPEG.includes(key) ? "jpg" : "webp"}`;
/** The 640 px WebP copy, for gallery cards. */
export const thumbUrl = (key: string) => `/samples/thumb/${folder(key)}${key}.webp`;
/** The preview copy of a sample picture URL (`/samples/x.webp` becomes `/samples/thumb/x.webp`). Other URLs are returned as they are. */
export const previewUrlFor = (src: string) =>
  src.startsWith("/samples/") && !src.startsWith("/samples/thumb/")
    ? src.replace("/samples/", "/samples/thumb/").replace(/\.(jpg|webp)$/, ".webp")
    : src;
export const thumbSize = (key: SamplePhoto): [number, number] => {
  const [w, h] = SAMPLE_PHOTOS[key];
  return [640, Math.round((640 * h) / w)];
};

/**
 * Six pictures per template: the cover first, then five for the inside pages. No picture is repeated in a row, and the pictures
 * suit the occasion (a baby book never shows a zebra). Templates with stored pages (`interior`) bring their own pictures.
 */
export const PHOTOS_BY_TEMPLATE: Record<string, readonly SamplePhoto[]> = {
  "cream-gold-wedding": [
    "wedding",
    "wedding-field",
    "wedding-sunset",
    "prints-and-boxes",
    "older-couple",
    "family",
  ],
  "soft-rose-anniversary": [
    "older-couple",
    "wedding",
    "calendars",
    "prints-and-boxes",
    "wedding-sunset",
    "family",
  ],
  "pale-pink-baby": [
    "baby-foot",
    "baby-feet-held",
    "baby",
    "toddler-first-steps",
    "family",
    "prints-and-boxes",
  ],
  "orange-cream-birthday": [
    "birthday",
    "adult-birthday-friends",
    "family",
    "hero-album",
    "travel",
    "prints-and-boxes",
  ],
  "navy-gold-graduation": [
    "graduation-cap-toss",
    "graduation",
    "family",
    "hero-album",
    "prints-and-boxes",
    "calendars",
  ],
  "cream-green-family": [
    "family",
    "hero-album",
    "birthday",
    "calendars",
    "older-couple",
    "prints-and-boxes",
  ],
  "dune-red-travel": [
    "red-dune-crest-sunrise",
    "dune-hikers",
    "deadvlei",
    "travel",
    "hero-album",
    "kolmanskop",
  ],
  "coast-travel": [
    "skeleton-coast",
    "swakopmund",
    "walvis-bay-coast",
    "travel",
    "fish-river-canyon",
    "dunes",
  ],
  "bush-green-travel": [
    "etosha-elephants",
    "zebra-waterhole",
    "zambezi-baobab",
    "travel",
    "welwitschia",
    "spitzkoppe",
  ],
  "yellow-black-friends": [
    "adult-birthday-friends",
    "travel",
    "dune-hikers",
    "hero-album",
    "zebra-waterhole",
    "birthday",
  ],
  "charcoal-album": [
    "prints-and-boxes",
    "etosha-elephants",
    "wedding-sunset",
    "skeleton-coast",
    "memorial",
    "fish-river-canyon",
  ],
};

/** Where in the picture the square cover window should sit (percent from the left), so the subject is not cut off. */
export const COVER_FOCUS_X: Partial<Record<SamplePhoto, number>> = {
  deadvlei: 25,
  "etosha-elephants": 60,
  "zebra-waterhole": 30,
  "fish-river-canyon": 60,
  "skeleton-coast": 65,
  birthday: 55,
  family: 35,
  travel: 60,
  calendars: 30,
  "dune-hikers": 20,
  "red-dune-crest-sunrise": 70,
  welwitschia: 45,
  "zambezi-baobab": 40,
};

/**
 * The pictures for a template's preview. `lead` (a cover art choice's own picture) takes the cover place; the same picture is
 * taken out of the rest of the row so nothing shows twice.
 */
export function samplePhotosFor(
  templateId: string,
  fallback: readonly SamplePhoto[],
  lead?: SamplePhoto,
): SamplePhoto[] {
  const row = [...(PHOTOS_BY_TEMPLATE[templateId] ?? fallback)];
  if (!lead) return row;
  return [lead, ...row.filter((k) => k !== lead)].slice(0, row.length);
}
