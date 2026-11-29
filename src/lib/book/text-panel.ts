import { contrastRatio, isSafeCssColour, parseColour, readableItemColour, STUDIO_COLOUR_VALUES, STUDIO_DARK, STUDIO_PAPER } from "./readable-colour";
import type { CoverItemColour, StudioColour } from "./studio";

/**
 * A rounded colour panel behind a children's text frame. It is a field of the frame (`frame.panel`), so it moves,
 * resizes, turns and saves with the text. The colour is a studio swatch name or a safe CSS colour (usually one of the
 * book's palette colours); the words on it are always the more readable of ink and ivory (`panelTextColour`).
 */
export interface TextPanel {
  /** A studio swatch name (ivory, terracotta, sage, ink, rose) or a hex, rgb, hsl or oklch colour. */
  colour: string;
  /** 0.5 to 1. Below 0.5 the panel is too faint for the words to stay readable over a picture. */
  opacity: number;
  /** Corner roundness in cqw (percent of the page width), 0 to 8. */
  radius?: number | undefined;
}

/** How far the panel reaches past the text box on every side, in cqw. */
export const PANEL_PAD_CQW = 2.6;
export const PANEL_OPACITY = { min: 0.5, max: 1, default: 0.9 } as const;
export const PANEL_RADIUS = { max: 8, default: 4 } as const;
/** WCAG AA for normal text. */
export const PANEL_MIN_CONTRAST = 4.5;

const SWATCHES: string[] = Object.keys(STUDIO_COLOUR_VALUES);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export const newTextPanel = (colour: string, opacity: number = PANEL_OPACITY.default): TextPanel => ({ colour, opacity: clamp(opacity, PANEL_OPACITY.min, PANEL_OPACITY.max), radius: PANEL_RADIUS.default });

/** The panel as stored data, repaired: a bad colour drops the panel, a bad opacity or radius is clamped. Never throws. */
export function sanitisePanel(value: unknown): TextPanel | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as { colour?: unknown; opacity?: unknown; radius?: unknown };
  const colour = typeof v.colour === "string" ? v.colour.trim() : "";
  if (!(SWATCHES.includes(colour) || isSafeCssColour(colour))) return undefined;
  const opacity = typeof v.opacity === "number" && Number.isFinite(v.opacity) ? clamp(v.opacity, PANEL_OPACITY.min, PANEL_OPACITY.max) : PANEL_OPACITY.default;
  const radius = typeof v.radius === "number" && Number.isFinite(v.radius) ? clamp(v.radius, 0, PANEL_RADIUS.max) : PANEL_RADIUS.default;
  return { colour, opacity, radius };
}

/** The CSS value the renderer paints the panel with (a swatch becomes its CSS variable), blended with the page by `opacity`. */
export function panelCss(panel: TextPanel): string | undefined {
  const base = SWATCHES.includes(panel.colour) ? `var(--studio-${panel.colour})` : isSafeCssColour(panel.colour) ? panel.colour : undefined;
  if (!base) return undefined;
  const o = clamp(panel.opacity, PANEL_OPACITY.min, PANEL_OPACITY.max);
  return o >= 1 ? base : `color-mix(in srgb, ${base} ${Math.round(o * 100)}%, transparent)`;
}

/** The panel colour as a value luminance can be worked out from. */
export const panelBackdrop = (panel: TextPanel): string | undefined => (SWATCHES.includes(panel.colour) ? STUDIO_COLOUR_VALUES[panel.colour as StudioColour] : panel.colour);

/** What each item colour looks like, for contrast sums. Colours not listed (gold) count as unreadable choices. */
const ITEM_COLOUR_VALUE: Partial<Record<string, string>> = { ink: STUDIO_DARK, ivory: STUDIO_PAPER, terracotta: STUDIO_COLOUR_VALUES.terracotta, sage: STUDIO_COLOUR_VALUES.sage, rose: STUDIO_COLOUR_VALUES.rose };

/** Contrast of the item colour on the panel (1 when either cannot be read). */
export function panelContrast(panel: TextPanel, colour: CoverItemColour | undefined): number {
  const back = panelBackdrop(panel), front = ITEM_COLOUR_VALUE[colour ?? "ink"];
  return back && front && parseColour(back) ? contrastRatio(front, back) : 1;
}

/** The text colour to draw on a panel: the chosen one when it reads well (4.5 : 1), otherwise ink or ivory, whichever is clearer. */
export function panelTextColour(panel: TextPanel | undefined, colour: CoverItemColour | undefined): CoverItemColour {
  if (!panel) return colour ?? "ink";
  if (panelContrast(panel, colour) >= PANEL_MIN_CONTRAST) return colour ?? "ink";
  return readableItemColour(panelBackdrop(panel));
}
