import { sampleCover, sampleImages } from "./StudioTemplatePreview";
import type { DesignTemplate } from "@/lib/book/design-templates";
import { newStudioPage, type StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";

/** Captions for the eight sample interior pages; empty means a page of pictures only. */
export const SAMPLE_CAPTIONS = ["First light on Dune 45", "", "The tree that holds the evening", "", "Stars so thick the sky looked stitched", "", "Where the desert meets the sea", ""];

/**
 * A finished sample book for a design template: its real cover, its own page layouts and colours, neutral
 * placeholder pictures. Drawn by the real renderer, so it matches what a customer would get.
 */
export function buildSampleDesign(template: DesignTemplate): { design: StudioDesign; images: Record<string, RenderImage> } {
  const layouts = template.layouts.length ? template.layouts : (["full", "two-rows"] as const);
  const pages = SAMPLE_CAPTIONS.map((text, i) => ({
    ...newStudioPage(layouts[i % layouts.length]!, ["s1", "s2", "s3", "s4"].slice(i % 4, (i % 4) + 3)),
    text: text || (i === 1 ? template.sampleCaption : ""),
  }));
  return {
    design: { version: 1, binding: "hardcover", front: sampleCover(template), back: sampleCover(template, true), pages, palette: template.palette },
    images: sampleImages(template),
  };
}
