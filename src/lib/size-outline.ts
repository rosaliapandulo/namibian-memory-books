import type { BookSize } from "@/lib/catalog";

export interface SizeOutline { widthCm: number; heightCm: number; widthPct: number; heightPct: number }

/** The longest edge of any book we print, in cm: every outline is drawn against this so sizes compare true to scale. */
export const OUTLINE_SCALE_CM = 30;

/** Width and height of a size in cm (read from its "20 × 20 cm" text) and as a percentage of the common 30 cm box. */
export function sizeOutline(size: Pick<BookSize, "dimensions">, scaleCm: number = OUTLINE_SCALE_CM): SizeOutline {
  const [w, h] = size.dimensions.replace(/cm/i, "").split(/[x×]/i).map((n) => Number(n.trim().replace(",", ".")));
  const widthCm = w as number;
  const heightCm = h as number;
  return { widthCm, heightCm, widthPct: (widthCm / scaleCm) * 100, heightPct: (heightCm / scaleCm) * 100 };
}
