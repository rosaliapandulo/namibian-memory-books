import type { BookPageData } from "./types";
import type { ClipartId, StudioPalette } from "./studio";

/**
 * Look kits: the "feel" of a template, kept as data. A kit adds a paper texture under the photos and a little
 * watercolour art that runs off the page corner. It never moves photos or words. The palette and the font pairing
 * come from the template itself (design-templates.ts), so a kit only holds what a template did not already have.
 * Everything is drawn from art and fonts the site already ships; the textures are tiny generated tiles (styles-kit.css).
 */

export const KIT_TEXTURES = ["paper", "linen", "wash", "sand"] as const;
export type KitTexture = (typeof KIT_TEXTURES)[number];
export type KitRole = "cover" | "start" | "accent";

/** One piece of art. Geometry is percent of the page. A piece that starts left of, above, right of or below the page runs off its edge. */
export type KitArt = { clip: ClipartId; x: number; y: number; w: number; h: number; rotation: number; on: KitRole; opacity: number };

export type LookKit = {
  /** The template this kit belongs to. */
  id: string;
  texture: KitTexture;
  /** The fonts in plain words, for the picker. They are the book's existing serif or sans fonts. */
  pairing: string;
  art: KitArt[];
  /** An accent piece goes on every this-many pages after the first, so most pages stay clean. */
  every: number;
};

const SIZE = 34;
const OFF = 8;
type Corner = "tl" | "tr" | "bl" | "br";
const at = (corner: Corner, clip: ClipartId, on: KitRole, rotation = 0, opacity = 0.9, size = SIZE): KitArt => ({
  clip, on, rotation, opacity, w: size, h: size,
  x: corner === "tl" || corner === "bl" ? -OFF : 100 + OFF - size,
  y: corner === "tl" || corner === "tr" ? -OFF : 100 + OFF - size,
});

const SERIF = "Cormorant Garamond headings with Jost details";
const SANS = "Jost headings and details";

const kit = (id: string, texture: KitTexture, pairing: string, art: KitArt[], every = 5): LookKit => ({ id, texture, pairing, art, every });

export const LOOK_KITS: Record<string, LookKit> = Object.fromEntries([
  kit("cream-gold-wedding", "linen", SERIF, [at("tl", "wc-wed-bouquet", "cover", -25), at("br", "wc-wed-bouquet", "start", 155), at("tr", "wc-wed-dove", "accent", 10, 0.85, 28)]),
  kit("soft-rose-anniversary", "wash", SERIF, [at("tr", "wc-wed-dove", "cover", 0, 0.9, 30), at("bl", "wc-wed-bouquet", "start", 20), at("br", "wc-wed-bouquet", "accent", 160, 0.85, 28)]),
  kit("pale-pink-baby", "wash", SERIF, [at("tr", "wc-baby-moon", "cover", 0, 0.9, 30), at("bl", "wc-baby-rattle", "start", -15), at("br", "wc-baby-moon", "accent", 15, 0.85, 26)], 4),
  kit("orange-cream-birthday", "paper", SANS, [at("tl", "wc-bday-cupcake", "cover", -10), at("br", "wc-bday-gift", "start", 8), at("tr", "wc-bday-cupcake", "accent", 12, 0.85, 26)], 4),
  kit("navy-gold-graduation", "linen", SERIF, [at("tr", "wc-grad-diploma", "cover", 12, 0.95, 30), at("bl", "wc-grad-books", "start"), at("br", "wc-grad-diploma", "accent", -8, 0.85, 26)]),
  kit("cream-green-family", "paper", SERIF, [at("tl", "wc-fam-tree", "cover", 0, 0.95), at("tr", "wc-fam-kite", "start", 15), at("br", "wc-fam-tree", "accent", 0, 0.85, 26)]),
  kit("dune-red-travel", "sand", SERIF, [at("tl", "wc-sossusvlei", "cover", 0, 0.95), at("tr", "wc-trv-compass", "start", 12, 0.9, 30), at("br", "wc-sossusvlei", "accent", 0, 0.85, 28)]),
  kit("coast-travel", "sand", SANS, [at("tr", "wc-skeleton-coast", "cover", 0, 0.95), at("tl", "wc-swakopmund", "start", -6, 0.9, 30), at("bl", "wc-skeleton-coast", "accent", 0, 0.85, 28)]),
  kit("bush-green-travel", "paper", SERIF, [at("tr", "wc-etosha", "cover", 0, 0.95), at("tl", "wc-zambezi", "start", 6), at("bl", "wc-etosha", "accent", 0, 0.85, 28)]),
].map((k) => [k.id, k] as const));

/** The kit a palette points at, or none (plain pages, exactly as before). */
export const kitOf = (palette: Pick<StudioPalette, "look"> | undefined): LookKit | undefined => (palette?.look ? LOOK_KITS[palette.look] : undefined);

export const kitArtFor = (k: LookKit, role: KitRole): KitArt[] => k.art.filter((a) => a.on === role);
export const kitArtEntries = (k: LookKit, role: KitRole, edited?: readonly string[]) =>
  kitArtFor(k, role).map((art, index) => ({ art, key: k.id + ":" + role + ":" + index }))
    .filter(({ key }) => !edited?.includes(key));

/** The role of page `index` (0 = first page): the first page is a start page, then one accent page in every `every`. */
export const pageKitRole = (index: number, k: LookKit): "start" | "accent" | undefined =>
  index === 0 ? "start" : index % k.every === k.every - 1 ? "accent" : undefined;

/** The pages with each page's art role set for this kit (or cleared when there is none). Nothing else on a page changes. */
export function markKitPages(pages: BookPageData[], k: LookKit | undefined): BookPageData[] {
  return pages.map((pg, i) => {
    const role = k ? pageKitRole(i, k) : undefined;
    if (pg.kit === role) return pg;
    const { kit: _old, ...rest } = pg;
    return role ? { ...rest, kit: role } : rest;
  });
}

/** True when the visitor asked their browser to save data. Read once; the look is then left out on screen (styles-kit.css). */
export function markDataSaver(): void {
  if (typeof document === "undefined" || typeof navigator === "undefined") return;
  const c = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  if (c?.saveData) document.documentElement.setAttribute("data-save-data", "on");
}
