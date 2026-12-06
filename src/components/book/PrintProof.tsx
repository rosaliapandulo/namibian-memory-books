import { useMemo, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageNumberFor } from "@/lib/book/page-extras";
import { spreadHalf } from "@/lib/book/spread";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { PRINT_CONTRACT } from "@/lib/print/contract";
import { listPhotoPlacements, pageMm } from "@/lib/print/geometry";
import { checkPrintContract, type ImageSizes, type PrintRule } from "@/lib/print/issues";
import { PageShape } from "./page-shape";
import { StudioCoverView, StudioPageView } from "./StudioBook";
import { useBookFlow } from "./useBookFlow";
import "./print-proof.css";

export type PrintProofTarget = { kind: "front" | "back" } | { kind: "spread"; start: number };

const RISK_LABEL: Partial<Record<PrintRule, string>> = {
  "photo-low-resolution": "Low-resolution photo",
  "sample-picture": "Sample photo will not print",
  "text-outside-trim": "Text crosses the trim",
  "text-outside-safe": "Text is near the trim",
  "text-too-small": "Small text",
  "kids-text-too-small": "Small text",
  "caption-clipped": "Text may be clipped",
  "border-near-edge": "Border near the trim",
  "page-number-near-edge": "Page number near the trim",
};

function locationIndex(target: PrintProofTarget, count: number) {
  if (target.kind === "spread") return Number.isFinite(target.start) ? Math.min(count, Math.max(1, Math.floor(target.start / 2) + 1)) : 0;
  return target.kind === "back" ? count + 1 : 0;
}

/** A static design check. It does not create files, approve artwork, or change the draft. */
export function PrintProof({ design, images, photoSizes, initialTarget = { kind: "front" } }: {
  design: StudioDesign;
  images: Record<string, RenderImage>;
  photoSizes?: ImageSizes;
  initialTarget?: PrintProofTarget;
}) {
  const spreadCount = Math.ceil(design.pages.length / 2);
  const [location, setLocation] = useState(() => locationIndex(initialTarget, spreadCount));
  const [showGuides, setShowGuides] = useState(true);
  const active = Math.min(location, spreadCount + 1);
  const cover = active === 0 ? "front" : active === spreadCount + 1 ? "back" : null;
  const start = Math.max(0, (active - 1) * 2);
  const visiblePages = cover ? [] : design.pages.slice(start, start + 2);
  const visibleIds = new Set(cover ? [cover] : visiblePages.map((page) => page.id));
  const flow = useBookFlow(design);
  const { widthMm, heightMm } = pageMm(design);
  const guideStyle = {
    "--proof-inset-x": (100 * PRINT_CONTRACT.safeMarginMm / widthMm) + "%",
    "--proof-inset-y": (100 * PRINT_CONTRACT.safeMarginMm / heightMm) + "%",
  } as CSSProperties;

  const risks = useMemo(() => checkPrintContract(design, photoSizes)
    .filter((issue) => issue.severity !== "info" && RISK_LABEL[issue.rule])
    .sort((a, b) => Number(b.severity === "block") - Number(a.severity === "block")), [design, photoSizes]);
  const placements = useMemo(() => listPhotoPlacements(design), [design]);
  const here = risks.filter((issue) => issue.pageId && visibleIds.has(issue.pageId));
  const unknownIds = new Set(placements
    .filter((photo) => visibleIds.has(photo.pageId) && !here.some((issue) => issue.rule === "sample-picture" && issue.imageId === photo.imageId))
    .filter(({ imageId }) => !(photoSizes?.[imageId]?.width && photoSizes?.[imageId]?.height))
    .map(({ imageId }) => imageId));
  const flaggedIds = new Set(risks.map((issue) => issue.pageId));
  const options = [
    { label: "Front cover", flagged: flaggedIds.has("front") },
    ...Array.from({ length: spreadCount }, (_, i) => {
      const n = i * 2 + 1;
      return {
        label: n < design.pages.length ? "Pages " + n + "–" + (n + 1) : "Page " + n,
        flagged: design.pages.slice(n - 1, n + 1).some((page) => flaggedIds.has(page.id)),
      };
    }),
    { label: "Back cover", flagged: flaggedIds.has("back") },
  ];

  return (
    <section className="print-proof" aria-label="Print proof" style={guideStyle}>
      <header className="print-proof-intro">
        <h3>Print proof</h3>
        <p className="print-proof-copy">Intended finished size: {widthMm} × {heightMm} mm. This is an on-screen guide, not a final PDF or printer approval. {PRINT_CONTRACT.unconfirmed ? "Printer specifications are not yet confirmed." : "Your printed result may differ from what appears on screen."}</p>
      </header>
      <div className="print-proof-toolbar">
        <div className="print-proof-nav" role="group" aria-label="Browse proof">
          <button type="button" className="print-proof-button" aria-label="Previous proof location" aria-disabled={active === 0} onClick={() => active > 0 && setLocation(active - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
          <button type="button" className="print-proof-button" aria-label="Next proof location" aria-disabled={active === spreadCount + 1} onClick={() => active <= spreadCount && setLocation(active + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
        </div>
        <label className="print-proof-location">
          <span>Proof location</span>
          <select value={active} onChange={(event) => setLocation(Number(event.currentTarget.value))}>
            {options.map(({ label, flagged }, i) => <option key={label} value={i}>{label}{flagged ? " (review)" : ""}</option>)}
          </select>
        </label>
        <label className="print-proof-guide-toggle"><input type="checkbox" checked={showGuides} onChange={(event) => setShowGuides(event.currentTarget.checked)} /> Show trim and safe area</label>
      </div>
      {showGuides && <div className="print-proof-legend">
        <span><i aria-hidden="true" /> Trim: intended finished edge</span>
        <span><i data-safe="" aria-hidden="true" /> Safe area: keep important text inside ({PRINT_CONTRACT.safeMarginMm} mm design guide)</span>
      </div>}
      <div className="print-proof-sheets" data-pair={visiblePages.length === 2}>
        <PageShape sizeId={design.sizeId}>
          {cover ? (
            <figure className="print-proof-sheet">
              <div className="print-proof-art">
                <StudioCoverView cover={design[cover]} images={images} binding={design.binding} palette={design.palette} flow={flow} language={design.language} />
                {showGuides && <div className="print-proof-lines" aria-hidden="true" />}
              </div>
              <figcaption>{options[active]?.label}</figcaption>
            </figure>
          ) : visiblePages.map((page, offset) => (
            <figure key={page.id} className="print-proof-sheet">
              <div className="print-proof-art">
                <StudioPageView page={page} images={images} palette={design.palette} font={design.front.font} flow={flow} language={design.language} pageNumber={pageNumberFor(design, start + offset)} spreadHalf={spreadHalf(design, start + offset)} />
                {showGuides && <div className="print-proof-lines" aria-hidden="true" />}
              </div>
              <figcaption>Page {start + offset + 1}</figcaption>
            </figure>
          ))}
        </PageShape>
      </div>
      <section className="print-proof-checks" aria-label="Print checks at this location">
        <h4>Checks · {options[active]?.label}</h4>
        <p className="print-proof-copy" role="status">{here.length ? (here.length === 1 ? "1 issue to review." : here.length + " issues to review.") : "No issues found in the available checks."}{unknownIds.size > 0 && (unknownIds.size === 1 ? " Original resolution is not available for 1 photo here." : " Original resolution is not available for " + unknownIds.size + " photos here.")}</p>
        {here.length > 0 && <ul>
          {here.map((issue) => <li key={issue.id} data-severity={issue.severity}><strong>{RISK_LABEL[issue.rule]}</strong><p>{issue.message} {issue.fix}</p></li>)}
        </ul>}
        {risks.length > here.length && <p className="print-proof-copy">Other locations with warnings are marked “review” in the location list.</p>}
      </section>
    </section>
  );
}
