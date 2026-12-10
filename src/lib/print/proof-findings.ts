import type { StudioDesign } from "@/lib/book/studio";
import { isSampleImageId } from "@/lib/book/sample-images";
import { listPhotoPlacements } from "./geometry";
import { checkPrintContract, type ImageSizes, type PrintIssue, type PrintRule } from "./issues";

export const PROOF_RISK_LABEL: Partial<Record<PrintRule, string>> = {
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

type ProofLocation = {
  index: number;
  label: string;
  issues: PrintIssue[];
  unmeasured: Set<string>;
};

export function proofFindingLocation(issue: PrintIssue): string {
  const page = issue.pageId === "front" ? "Front cover" : issue.pageId === "back" ? "Back cover" : `Page ${issue.pageNumber}`;
  if (issue.slotId?.startsWith("slot-")) return `${page}, photo slot ${Number(issue.slotId.slice(5)) + 1}`;
  return page;
}

/** Group once per design, not once for every spread selection. */
export function collectProofFindings(design: StudioDesign, sizes: ImageSizes = {}) {
  const spreadCount = Math.ceil(design.pages.length / 2);
  const locations: ProofLocation[] = Array.from({ length: spreadCount + 2 }, (_, index) => {
    const left = (index - 1) * 2 + 1;
    const label = index === 0 ? "Front cover" :
      index === spreadCount + 1 ? "Back cover" :
        left < design.pages.length ? `Pages ${left}–${left + 1}` : `Page ${left}`;
    return { index, label, issues: [], unmeasured: new Set() };
  });
  const indexFor = new Map<string, number>([["front", 0], ["back", spreadCount + 1]]);
  design.pages.forEach((page, index) => indexFor.set(page.id, Math.floor(index / 2) + 1));

  for (const issue of checkPrintContract(design, sizes)) {
    if (!issue.pageId || issue.severity === "info" || !PROOF_RISK_LABEL[issue.rule]) continue;
    const index = indexFor.get(issue.pageId);
    if (index !== undefined) locations[index]?.issues.push(issue);
  }

  for (const photo of listPhotoPlacements(design)) {
    const size = sizes[photo.imageId];
    const known = size && Number.isFinite(size.width) && size.width > 0 && Number.isFinite(size.height) && size.height > 0;
    if (known || isSampleImageId(photo.imageId)) continue;
    const index = indexFor.get(photo.pageId);
    if (index !== undefined) locations[index]?.unmeasured.add(photo.imageId);
  }

  for (const location of locations) {
    location.issues.sort((a, b) => Number(b.severity === "block") - Number(a.severity === "block"));
    // Invalid dimensions can be reported by the shared contract as 0 ppi.
    // Proof instead identifies these explicitly as unavailable.
    location.issues = location.issues.filter((issue) =>
      issue.rule !== "photo-low-resolution" || !issue.imageId || !location.unmeasured.has(issue.imageId));
  }
  return locations;
}
