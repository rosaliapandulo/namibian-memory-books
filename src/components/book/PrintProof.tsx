import { useMemo, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageNumberFor } from "@/lib/book/page-extras";
import { spreadHalf } from "@/lib/book/spread";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { PRINT_CONTRACT } from "@/lib/print/contract";
import { pageMm } from "@/lib/print/geometry";
import type { ImageSizes } from "@/lib/print/issues";
import { collectProofFindings, proofFindingLocation, PROOF_RISK_LABEL } from "@/lib/print/proof-findings";
import { PageShape } from "./page-shape";
import { StudioCoverView, StudioPageView } from "./StudioBook";
import { useBookFlow } from "./useBookFlow";
import "./print-proof.css";

export type PrintProofTarget = { kind: "front" | "back" } | { kind: "spread"; start: number };

function locationIndex(target: PrintProofTarget, count: number) {
  if (target.kind === "spread") return Number.isFinite(target.start) ? Math.min(count, Math.max(1, Math.floor(target.start / 2) + 1)) : 0;
  return target.kind === "back" ? count + 1 : 0;
}

/** A static design check. It does not create files, approve artwork, or change the draft. */
export function PrintProof({ design, images, photoSizes, initialTarget = { kind: "front" }, onTargetChange }: {
  design: StudioDesign;
  images: Record<string, RenderImage>;
  photoSizes?: ImageSizes;
  initialTarget?: PrintProofTarget;
  onTargetChange?: ((target: PrintProofTarget) => void) | undefined;
}) {
  const spreadCount = Math.ceil(design.pages.length / 2);
  const [location, updateLocation] = useState(() => locationIndex(initialTarget, spreadCount));
  const setLocation = (next: number) => {
    updateLocation(next);
    onTargetChange?.(next === 0 ? { kind: "front" } : next >= spreadCount + 1 ? { kind: "back" } : { kind: "spread", start: (next - 1) * 2 });
  };
  const [showGuides, setShowGuides] = useState(true);
  const active = Math.min(location, spreadCount + 1);
  const cover = active === 0 ? "front" : active === spreadCount + 1 ? "back" : null;
  const start = Math.max(0, (active - 1) * 2);
  const visiblePages = cover ? [] : design.pages.slice(start, start + 2);

  const flow = useBookFlow(design);
  const { widthMm, heightMm } = pageMm(design);
  const guideStyle = {
    "--proof-inset-x": (100 * PRINT_CONTRACT.safeMarginMm / widthMm) + "%",
    "--proof-inset-y": (100 * PRINT_CONTRACT.safeMarginMm / heightMm) + "%",
  } as CSSProperties;

  const options = useMemo(() => collectProofFindings(design, photoSizes), [design, photoSizes]);
  const reviewLocations = useMemo(() => options.filter((item) => item.issues.length || item.unmeasured.size), [options]);
  const current = options[active];
  const here = current?.issues ?? [];
  const unknownCount = current?.unmeasured.size ?? 0;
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
            {options.map(({ label, index, issues, unmeasured }) => <option key={label} value={index}>{label}{issues.length || unmeasured.size ? " (review)" : ""}</option>)}
          </select>
        </label>
        <label className="print-proof-guide-toggle"><input type="checkbox" checked={showGuides} onChange={(event) => setShowGuides(event.currentTarget.checked)} /> Show trim and safe area</label>
      </div>
      {showGuides && <div className="print-proof-legend">
        <span><i aria-hidden="true" /> Trim: intended finished edge</span>
        <span><i data-safe="" aria-hidden="true" /> Safe area: keep important text inside ({PRINT_CONTRACT.safeMarginMm} mm design guide)</span>
      </div>}
      {reviewLocations.length > 0 && <details className="print-proof-review-list">
        <summary>Review locations ({reviewLocations.length})</summary>
        <ul>
          {reviewLocations.map(({ index, label, issues, unmeasured }) => <li key={index}>
            <button type="button" className="print-proof-button" aria-current={active === index ? "location" : undefined} onClick={() => setLocation(index)}>
              {label} <span>{[issues.length ? issues.length + (issues.length === 1 ? " warning" : " warnings") : "", unmeasured.size ? unmeasured.size + " resolution unknown" : ""].filter(Boolean).join(", ")}</span>
            </button>
          </li>)}
        </ul>
      </details>}
      <div className="print-proof-sheets" data-pair={visiblePages.length === 2}>
        <PageShape sizeId={design.sizeId}>
          {cover ? (
            <figure className="print-proof-sheet">
              <div className="print-proof-art">
                <StudioCoverView cover={design[cover]} images={images} binding={design.binding} coverStock={design.coverStock} linen={design.linen} isBack={cover === "back"} palette={design.palette} flow={flow} language={design.language} />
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
        <p className="print-proof-copy" role="status">{here.length
          ? here.length === 1 ? "1 issue to review." : here.length + " issues to review."
          : unknownCount ? "Review incomplete." : "No issues found in the available checks."}
          {unknownCount > 0 && (unknownCount === 1 ? " Original resolution is not available for 1 photo here." : " Original resolution is not available for " + unknownCount + " photos here.")}
        </p>
        {here.length > 0 && <ul>
          {here.map((issue) => <li key={issue.id} data-severity={issue.severity}>
            <strong>{PROOF_RISK_LABEL[issue.rule]}</strong>
            <span className="print-proof-finding-place">{proofFindingLocation(issue)}</span>
            <p>{issue.rule === "photo-low-resolution" ? "At this size and crop, the photo falls below the on-screen target of " + PRINT_CONTRACT.dpi.warnBelow + " pixels per inch." : issue.message} {issue.fix}</p>
          </li>)}
        </ul>}
      </section>
    </section>
  );
}
