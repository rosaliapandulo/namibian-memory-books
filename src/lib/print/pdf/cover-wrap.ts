import { PRINT_CONTRACT, printedPageCountFor, spineWidthMm, trimFor, type PrintBinding } from "../contract";
import type { PageSpec } from "./boxes";

/**
 * Layout of the flat cover file: back panel, spine, front panel, and (hardcover) the wrap that folds round the boards.
 * Rectangles are in mm measured from the TOP LEFT of the flat TRIM (y goes down). The bleed lies outside this area.
 * All numbers come from the print contract: spine = leaves x leaf thickness + board allowance, wrap = 15 mm hardcover.
 */
export type MmRect = { x: number; y: number; w: number; h: number };

export type CoverWrapLayout = {
  trimWidthMm: number;
  trimHeightMm: number;
  bleedMm: number;
  wrapMm: number;
  spineMm: number;
  printedPages: number;
  back: MmRect;
  spine: MmRect;
  front: MmRect;
  /** x of every fold, from the left trim edge, for the marks. A hardcover has four (board edges and both spine edges); a softcover two. */
  foldXsMm: number[];
  /** Size of the whole file art: flat trim plus bleed. */
  sheetWidthMm: number;
  sheetHeightMm: number;
  /** The same data as the page spec used for boxes and marks. */
  spec: PageSpec;
};

const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** `interiorPages` is the number of pages in the design; the printed count rounds up to the next page count the printer takes. */
export function coverWrapLayout(sizeId: string | undefined, interiorPages: number, binding: PrintBinding, bleedMm: number, kind?: Parameters<typeof printedPageCountFor>[2]): CoverWrapLayout {
  const trim = trimFor(sizeId);
  const printed = printedPageCountFor(sizeId, interiorPages, kind) ?? interiorPages;
  const spine = spineWidthMm(printed, binding);
  const wrap = PRINT_CONTRACT.coverWrapMm[binding];
  const bleed = Math.max(0, bleedMm);
  const flatW = r3(trim.widthMm * 2 + spine + 2 * wrap);
  const flatH = r3(trim.heightMm + 2 * wrap);
  const back: MmRect = { x: wrap, y: wrap, w: trim.widthMm, h: trim.heightMm };
  const spineRect: MmRect = { x: r3(wrap + trim.widthMm), y: wrap, w: spine, h: trim.heightMm };
  const front: MmRect = { x: r3(wrap + trim.widthMm + spine), y: wrap, w: trim.widthMm, h: trim.heightMm };
  const folds = [back.x, spineRect.x, front.x, r3(front.x + front.w)];
  const foldXsMm = wrap > 0 ? folds : [spineRect.x, front.x];
  return {
    trimWidthMm: flatW, trimHeightMm: flatH, bleedMm: bleed, wrapMm: wrap, spineMm: spine, printedPages: printed,
    back, spine: spineRect, front, foldXsMm,
    sheetWidthMm: r3(flatW + 2 * bleed), sheetHeightMm: r3(flatH + 2 * bleed),
    spec: { trimWidthMm: flatW, trimHeightMm: flatH, bleedMm: bleed, foldXsMm },
  };
}
