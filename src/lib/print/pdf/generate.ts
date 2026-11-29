import type { StudioDesign } from "@/lib/book/studio";
import { PRINT_SPEC_CONFIRMED, clampBleed } from "@/lib/book/print-spec";
import { resolveKind } from "@/lib/book/trims";
import { PRINT_CONTRACT, printedPageCountFor, trimFor } from "../contract";
import type { ImageSizes } from "../issues";
import { buildCoverPdf, buildInteriorPdf, type BuildProgress, type RenderedImage, type Rgb } from "./build";
import { coverWrapLayout } from "./cover-wrap";
import { buildJobTicket, type JobTicket } from "./manifest";

/**
 * Makes the three files for the printer: interior PDF, cover PDF and the job ticket.
 * The rasteriser (browser only, see rasterize.ts) turns one sheet at a time into a picture, so this module is
 * plain and testable. The order of sheets is the print sequence: 0 is the front cover, 1..n the pages, n+1 the back cover.
 */

export const RASTER_DPI = 300;

export type SpineRequest = {
  widthMm: number;
  /** Flat cover height plus bleed on both sides. */
  heightMm: number;
  text: string;
  /** A studio colour name, or "cover" to take the front cover colour. */
  colour: string;
  /** Front cover edge colour, for "cover". */
  coverColour: Rgb;
  dpi: number;
};

export interface PrintRasterizer {
  /** Picture of one sheet (trim plus bleed) at `dpi`. `index` follows the print sequence. */
  sheet(index: number, sheetMm: { w: number; h: number }, dpi: number): Promise<RenderedImage>;
  /** The spine strip with wording, or null when there is nothing to draw. */
  spine(req: SpineRequest): Promise<RenderedImage | null>;
}

export type GenerateInput = {
  bookId: string;
  title: string;
  design: StudioDesign;
  images: ImageSizes;
  bleedMm: number;
  rasterizer: PrintRasterizer;
  dpi?: number;
  onProgress?: (p: BuildProgress) => void;
  signal?: AbortSignal;
  yieldToBrowser?: () => Promise<void>;
  now?: Date;
};

export type PrintFiles = {
  interior: { name: string; bytes: Uint8Array };
  cover: { name: string; bytes: Uint8Array };
  ticket: { name: string; json: string; data: JobTicket };
};

/** A name that is safe on any computer: letters, digits and dashes. */
export function fileStem(bookId: string, title: string): string {
  const slug = title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  const id = bookId.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24);
  return [slug || "book", id].filter(Boolean).join("-");
}

export const PRINT_FILES_UNCONFIRMED = () => PRINT_CONTRACT.unconfirmed || !PRINT_SPEC_CONFIRMED;

export async function generatePrintFiles(input: GenerateInput): Promise<PrintFiles> {
  const { design } = input;
  const bleed = clampBleed(input.bleedMm);
  const dpi = input.dpi ?? RASTER_DPI;
  const trim = trimFor(design.sizeId);
  const kind = resolveKind(trim.id, design.kind);
  const unconfirmed = PRINT_FILES_UNCONFIRMED();
  const pageCount = design.pages.length;
  const layout = coverWrapLayout(design.sizeId, pageCount, design.binding, bleed, kind);
  const printed = printedPageCountFor(design.sizeId, pageCount, kind) ?? pageCount;
  const stem = fileStem(input.bookId, input.title);
  const base = { bookId: input.bookId, title: input.title, unconfirmed, ...(input.onProgress ? { onProgress: input.onProgress } : {}), ...(input.signal ? { signal: input.signal } : {}), ...(input.yieldToBrowser ? { yieldToBrowser: input.yieldToBrowser } : {}), ...(input.now ? { now: input.now } : {}) };

  const pageSpec = { trimWidthMm: trim.widthMm, trimHeightMm: trim.heightMm, bleedMm: bleed };
  const sheetMm = { w: trim.widthMm + 2 * bleed, h: trim.heightMm + 2 * bleed };
  const interior = await buildInteriorPdf(
    { spec: pageSpec, pageCount, printedPages: printed, renderPage: (i) => input.rasterizer.sheet(1 + i, sheetMm, dpi) },
    base,
  );

  const spineColour = design.spine?.colour ?? "cover";
  const spineText = (design.spine?.text ?? "").trim() || design.front.title.trim();
  let frontEdge: Rgb = [1, 1, 1];
  const cover = await buildCoverPdf(
    {
      layout,
      renderBack: () => input.rasterizer.sheet(1 + pageCount, sheetMm, dpi),
      renderFront: async () => { const r = await input.rasterizer.sheet(0, sheetMm, dpi); if (r.edge) frontEdge = r.edge; return r; },
      renderSpine: () => (spineText && layout.spineMm >= MIN_DRAWN_SPINE_MM
        ? input.rasterizer.spine({ widthMm: layout.spineMm, heightMm: layout.sheetHeightMm, text: spineText, colour: spineColour, coverColour: frontEdge, dpi })
        : Promise.resolve(null)),
    },
    base,
  );

  const files = { rasterDpi: dpi, interiorFile: `${stem}-interior.pdf`, coverFile: `${stem}-cover.pdf`, blankPagesAdded: interior.blankPagesAdded };
  const data = buildJobTicket({ bookId: input.bookId, title: input.title, design, images: input.images, bleedMm: bleed, files, ...(input.now ? { now: input.now } : {}) });
  return {
    interior: { name: files.interiorFile, bytes: interior.bytes },
    cover: { name: files.coverFile, bytes: cover.bytes },
    ticket: { name: `${stem}-job-ticket.json`, json: `${JSON.stringify(data, null, 2)}\n`, data },
  };
}

/** A spine thinner than this carries no wording in the file (the text would be under about 5 pt). */
export const MIN_DRAWN_SPINE_MM = 2.5;
