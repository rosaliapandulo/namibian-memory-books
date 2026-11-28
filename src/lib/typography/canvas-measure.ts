/**
 * The browser's letter measurer for the flow engine: a canvas, the real font, at a fixed reference size, so
 * the result does not depend on the screen, the zoom or the print scale. Where a canvas is not available
 * (tests, very old browsers) a plain estimate is used so flow still works. See docs/typography.md.
 */
import type { FlowFont, Measure } from "./flow";

/** Reference scale: 1 cqw is measured as 10 px, so rounding never matters. */
const REF = 10;

export const fontShorthand = (f: FlowFont, px: number): string => `${f.italic ? "italic " : ""}${f.weight} ${px}px ${f.family}`;

/** Used when there is no canvas: an average letter is about half the font size wide. */
export const estimateMeasure: Measure = (text, font) => text.length * font.size * (0.5 + font.tracking);

let ctx: CanvasRenderingContext2D | null | undefined;
const widths = new Map<string, number>();

function context(): CanvasRenderingContext2D | null {
  if (ctx !== undefined) return ctx;
  try {
    const jsdom = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
    ctx = typeof document !== "undefined" && !jsdom ? document.createElement("canvas").getContext("2d") : null;
  } catch { ctx = null; }
  return ctx;
}

export const canMeasureWithCanvas = (): boolean => context() !== null;

const primary = (f: FlowFont): string => fontShorthand({ ...f, family: f.family.split(",")[0]!.trim() }, 16);
const readyFonts = new Set<string>();
/** True once the browser has the first family of this font (a fallback such as Georgia always counts as loaded, so only the first family is asked). */
function fontReady(f: FlowFont): boolean {
  const key = primary(f);
  if (readyFonts.has(key)) return true;
  let ok = true;
  try { ok = typeof document === "undefined" || !document.fonts || document.fonts.check(key); } catch { ok = true; }
  if (ok) readyFonts.add(key);
  return ok;
}
/** Set when something was measured in a fallback font: that answer is out of date as soon as the real font arrives. */
let measuredWithFallback = false;

export const canvasMeasure: Measure = (text, font) => {
  const c = context();
  if (!c) return estimateMeasure(text, font);
  const ready = fontReady(font);
  const key = `${fontShorthand(font, REF)}|${font.size}|${font.tracking}|${text}`;
  let w = ready ? widths.get(key) : undefined;
  if (w === undefined) {
    c.font = fontShorthand(font, font.size * REF);
    w = (c.measureText(text).width + Array.from(text).length * font.tracking * font.size * REF) / REF;
    if (ready) { if (widths.size > 20000) widths.clear(); widths.set(key, w); } else measuredWithFallback = true;
  }
  return w;
};

/** Asks the browser to load the fonts of these frames. Resolves true when a flow made earlier used a fallback font and is now out of date. */
export async function loadFlowFonts(fonts: readonly FlowFont[]): Promise<boolean> {
  if (typeof document === "undefined" || !document.fonts || !canMeasureWithCanvas()) return false;
  const wanted = new Map(fonts.map((f) => [primary(f), f]));
  await Promise.all([...wanted.keys()].map(async (s) => { try { await document.fonts.load(s); } catch { /* the fallback font stays */ } }));
  for (const f of wanted.values()) fontReady(f);
  if (!measuredWithFallback) return false;
  measuredWithFallback = false;
  widths.clear();
  return true;
}
