import { StudioCoverView, StudioPageView } from "./StudioBook";
import { PageShape } from "./page-shape";
import { pageNumberFor } from "@/lib/book/page-extras";
import { spreadHalf } from "@/lib/book/spread";
import { printSequence, sheetLabel, sheetSize } from "@/lib/book/print-spec";
import { stripSampleImages } from "@/lib/book/sample-images";
import { useBookFlow } from "./useBookFlow";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";

/**
 * Every sheet of a book at its real printed size: front cover, each page, back cover. The artwork is drawn
 * by the same renderer as the editor and scaled to fill trim plus bleed, so what prints matches the preview.
 * Sizes are in millimetres; the page's @page rule makes the browser's Save as PDF produce one sheet per page.
 */
export function PrintSheets({ design: source, images, bleedMm, showGuides = false }: {
  design: StudioDesign; images: Record<string, RenderImage>; bleedMm: number; showGuides?: boolean;
}) {
  // Sample pictures from a template are for screens only; they never print.
  const design = stripSampleImages(source);
  const flow = useBookFlow(design);
  const { sheetMm, sheetHeightMm, bleedMm: bleed, trimMm, trimHeightMm } = sheetSize(design.sizeId, bleedMm);
  const font = design.front.font;
  return (
    <PageShape sizeId={design.sizeId}>
      <style>{`@page { size: ${sheetMm}mm ${sheetHeightMm}mm; margin: 0; }`}</style>
      <div className="print-sheets">
        {printSequence(design).map((sheet, i) => (
          <section key={i} className="print-sheet" aria-label={sheetLabel(sheet)} style={{ width: `${sheetMm}mm`, height: `${sheetHeightMm}mm` }}>
            {sheet.kind === "page"
              ? <StudioPageView palette={design.palette} flow={flow} language={design.language} font={font} page={design.pages[sheet.index]!} images={images} pageNumber={pageNumberFor(design, sheet.index)} spreadHalf={spreadHalf(design, sheet.index, { trimMm, trimHeightMm, bleedMm: bleed })} />
              : <StudioCoverView palette={design.palette} flow={flow} language={design.language} cover={sheet.kind === "front" ? design.front : design.back} images={images} binding={design.binding} />}
            {showGuides && bleed > 0 && <div className="print-trim-guide" aria-hidden="true" style={{ inset: `${bleed}mm` }} />}
          </section>
        ))}
      </div>
    </PageShape>
  );
}
