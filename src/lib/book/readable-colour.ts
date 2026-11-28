import type { BookPageData } from "./types";
import type { CoverItemColour, StudioColour, StudioCover, StudioDesign, StudioPalette } from "./studio";

type Rgb = { r: number; g: number; b: number };

/** The named studio colours as written in src/styles.css, so luminance can be computed without a browser. */
export const STUDIO_COLOUR_VALUES: Record<StudioColour, string> = {
  ivory: "oklch(0.969 0.02 80)",
  terracotta: "oklch(0.60 0.098 39)",
  sage: "oklch(0.71 0.046 140)",
  ink: "oklch(0.32 0.024 52)",
  rose: "oklch(0.82 0.045 21)",
};
/** Page paper and the two text colours a new text box can take ("paper" is the ivory swatch, "ink" the dark one). */
export const STUDIO_PAPER = "oklch(0.992 0.007 85)";
export const STUDIO_DARK = "oklch(0.26 0.022 53)";

const clamp = (n: number) => Math.min(255, Math.max(0, Math.round(n)));
const encode = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

function fromOklch(L: number, C: number, hDeg: number): Rgb {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  const [r, g, bl] = lin.map((v) => clamp(encode(Math.min(1, Math.max(0, v))) * 255)) as [number, number, number];
  return { r, g: g, b: bl };
}

/** Reads #rgb, #rrggbb, rgb(...) and oklch(...). Anything else (var(--x), names) is not readable here. */
export function parseColour(value: string | undefined | null): Rgb | null {
  const v = (value ?? "").trim().toLowerCase();
  if (!v) return null;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v);
  if (hex) {
    const h = hex[1]!.length === 3 ? hex[1]!.split("").map((c) => c + c).join("") : hex[1]!;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  const rgb = /^rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/.exec(v);
  if (rgb) return { r: clamp(Number(rgb[1])), g: clamp(Number(rgb[2])), b: clamp(Number(rgb[3])) };
  const ok = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(v);
  if (ok) return fromOklch(Number(ok[1]) / (ok[2] ? 100 : 1), Number(ok[3]), Number(ok[4]));
  return null;
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance({ r, g, b }: Rgb): number {
  const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio, 1 to 21. Unreadable colours count as no contrast. */
export function contrastRatio(a: string | Rgb, b: string | Rgb): number {
  const x = typeof a === "string" ? parseColour(a) : a, y = typeof b === "string" ? parseColour(b) : b;
  if (!x || !y) return 1;
  const [hi, lo] = [relativeLuminance(x), relativeLuminance(y)].sort((p, q) => q - p) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The text colour for a new text box sitting on this background: "ivory" on dark, "ink" on light.
 * Chooses whichever of the two has more contrast; an unknown background keeps the old default (ink).
 */
export function readableItemColour(background: string | undefined | null): CoverItemColour {
  const bg = parseColour(background);
  if (!bg) return "ink";
  return contrastRatio(STUDIO_PAPER, bg) > contrastRatio(STUDIO_DARK, bg) ? "ivory" : "ink";
}

/** The colour a cover is painted with. Template covers use the palette, named covers use the studio swatches. */
export function coverBackgroundColour(cover: Pick<StudioCover, "colour">, palette?: StudioPalette): string | undefined {
  if (cover.colour === "template") return palette?.cover;
  return STUDIO_COLOUR_VALUES[cover.colour];
}

export const isSafeCssColour = (v: string): boolean => SAFE_CSS_COLOUR.test(v.trim());
const SAFE_CSS_COLOUR = /^(#[0-9a-f]{3,8}|(oklch|rgb|rgba|hsl)\([0-9a-z .,%/+-]+\))$/i;
/**
 * The CSS colour for a page background: a studio swatch name (as a CSS variable), a palette role
 * (paper, ink, accent, cover) or a hex / oklch / rgb / hsl colour. Anything else is refused (undefined), so a saved design can never inject CSS.
 */
export function resolvePageBackground(background: string | undefined | null, palette?: StudioPalette): string | undefined {
  if (!background) return undefined;
  if (background in STUDIO_COLOUR_VALUES) return `var(--studio-${background})`;
  if (background === "paper") return palette?.paper ?? "var(--studio-paper)";
  if (background === "ink") return palette?.ink;
  if (background === "accent") return palette?.accent;
  if (background === "cover") return palette?.cover;
  return SAFE_CSS_COLOUR.test(background.trim()) ? background.trim() : undefined;
}

/** The colour an interior page is painted with, as a value luminance can be computed from: its own background, else the design's paper. */
export function pageBackgroundColour(page: Pick<BookPageData, "background">, palette?: StudioPalette): string {
  const named = page.background ? STUDIO_COLOUR_VALUES[page.background as StudioColour] : undefined;
  if (named) return named;
  const role = page.background === "paper" ? palette?.paper : page.background === "ink" ? palette?.ink : page.background === "accent" ? palette?.accent : page.background === "cover" ? palette?.cover : page.background;
  return (parseColour(role) ? role : undefined) ?? palette?.paper ?? STUDIO_PAPER;
}

/** Default colour for a text box just added to the cover ("front" or "back") or to an interior page. */
export function newTextColourFor(design: Pick<StudioDesign, "front" | "back" | "palette">, target: "front" | "back" | "page", page?: Pick<BookPageData, "background">): CoverItemColour {
  if (target === "page") return readableItemColour(pageBackgroundColour(page ?? {}, design.palette));
  return readableItemColour(coverBackgroundColour(design[target], design.palette));
}
