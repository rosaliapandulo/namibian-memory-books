import { checkPrintContract, type ImageSizes, type PrintIssue, type PrintRule, type PrintSeverity } from "@/lib/print/issues";
import { studioUsedImageIds, type StudioDesign } from "./studio";

/**
 * The check before ordering. It builds on the print contract (`src/lib/print`) and adds order-time wording and grouping.
 * Owner decision: warn clearly but ALLOW the order. Nothing here ever stops an order; a block level problem only asks
 * the customer to tick that they understand (see OrderBookDialog).
 */

export type PreflightLocation = { pageId: string; label: string; pageNumber: number | null };

export type PreflightItem = {
  id: string;
  rule: PrintRule;
  severity: Exclude<PrintSeverity, "info">;
  title: string;
  detail: string;
  fix: string;
  /** Where to look, in book order, first one first. */
  locations: PreflightLocation[];
  count: number;
};

export type PreflightResult = {
  /** Problems the customer should look at: warnings and block level problems, worst first. */
  items: PreflightItem[];
  /** Good to know, never shown as a problem (blank pages added, thin spine, and so on). */
  notes: PrintIssue[];
  warnCount: number;
  blockCount: number;
  /** Number of things to look at (one per line in the list). */
  problemCount: number;
  /** True when a block level problem asks for an explicit "I understand". Ordering is still allowed. */
  needsAcknowledge: boolean;
  /** Always true: the owner chose warn but allow. */
  canOrder: true;
  /** How many checks were run for the customer, how many are ready and how many need a look (ready + look = total). */
  checksTotal: number;
  checksReady: number;
  /** Photos used in the book whose pixel size was not known, so they were not checked for sharpness. */
  unmeasuredPhotos: number;
};

const locationLabel = (i: PrintIssue) => (i.pageId === "front" ? "Front cover" : i.pageId === "back" ? "Back cover" : i.pageNumber ? `Page ${i.pageNumber}` : "Whole book");
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

type Wording = (n: number, first: PrintIssue) => { title: string; detail: string };
const WORDING: Partial<Record<PrintRule, Wording>> = {
  "sample-picture": (n) => ({ title: plural(n, "A sample picture is still in your book", `${n} sample pictures are still in your book`), detail: "Sample pictures are never printed, so each of those spaces would print empty." }),
  "empty-page": (n) => ({ title: plural(n, "1 page is empty", `${n} pages are empty`), detail: "Empty pages print as plain paper." }),
  "missing-cover-photo": () => ({ title: "The front cover has no photo", detail: "The cover will print without a picture." }),
  "text-outside-trim": (n) => ({ title: plural(n, "Some words run off the page", "Words run off the page in " + n + " places"), detail: "Anything past the edge of the page is cut off." }),
  "text-outside-safe": (n) => ({ title: plural(n, "Some words are very close to the edge", "Words are very close to the edge in " + n + " places"), detail: "Trimming can shave a few millimetres off, and the words may be clipped." }),
  "text-too-small": (n) => ({ title: plural(n, "Some words are very small", "Words are very small in " + n + " places"), detail: "Text this small is hard to read when printed." }),
  "kids-text-too-small": (n) => ({ title: plural(n, "Some words are too small for a children's book", "Words are too small for a children's book in " + n + " places"), detail: "Small readers need big words. Make them at least 14 pt." }),
  "caption-clipped": (n) => ({ title: plural(n, "Some words may not fit their box", "Words may not fit their box in " + n + " places"), detail: "The end of the text could be cut off." }),
  "border-near-edge": (n) => ({ title: plural(n, "A page border is close to the edge", `${n} page borders are close to the edge`), detail: "A small trimming shift would make the border look uneven." }),
  "too-many-pages": (_n, first) => ({ title: "The book has too many pages", detail: first.message }),
};

function describe(rule: PrintRule, severity: "warn" | "block", n: number, first: PrintIssue) {
  if (rule === "photo-low-resolution") {
    return severity === "block"
      ? { title: plural(n, "A photo is too small for a full page", `${n} photos are too small for a full page`), detail: "They will print very blurry." }
      : { title: plural(n, "A photo is small and may print soft", `${n} photos are small and may print soft`), detail: "They are small for the size they sit at, so they may look soft or blurry." };
  }
  return WORDING[rule]?.(n, first) ?? { title: n === 1 ? first.message : `${first.message} (and ${n - 1} more)`, detail: "" };
}

/** The checks a customer is told about (the rules that have wording above, plus photo sharpness). */
const CUSTOMER_CHECKS: PrintRule[] = ["photo-low-resolution", ...(Object.keys(WORDING) as PrintRule[])];

const RANK: Record<string, number> = { block: 0, warn: 1 };

/** Runs the check. `sizes` holds the real pixel size of each photo in the book; a photo without one is not checked for sharpness. */
export function runPreflight(design: StudioDesign, sizes: ImageSizes = {}): PreflightResult {
  const issues = checkPrintContract(design, sizes);
  const notes = issues.filter((i) => i.severity === "info");
  const groups = new Map<string, PrintIssue[]>();
  for (const i of issues) {
    if (i.severity === "info") continue;
    const key = `${i.rule}:${i.severity}`;
    groups.set(key, [...(groups.get(key) ?? []), i]);
  }
  const items: PreflightItem[] = [...groups.entries()].map(([key, list]) => {
    const first = list[0]!;
    const severity = first.severity as "warn" | "block";
    const seen = new Set<string>();
    const locations = list.flatMap((i): PreflightLocation[] => {
      if (!i.pageId || seen.has(i.pageId)) return [];
      seen.add(i.pageId);
      return [{ pageId: i.pageId, label: locationLabel(i), pageNumber: i.pageNumber }];
    });
    const words = describe(first.rule, severity, list.length, first);
    return { id: key, rule: first.rule, severity, title: words.title, detail: words.detail, fix: first.fix, locations, count: list.length };
  }).sort((a, b) => RANK[a.severity]! - RANK[b.severity]!);
  const blockCount = items.filter((i) => i.severity === "block").length;
  const unmeasuredPhotos = [...studioUsedImageIds(design)].filter((id) => !sizes[id]).length;
  const checksTotal = Math.max(CUSTOMER_CHECKS.length, items.length);
  return { items, notes, checksTotal, checksReady: checksTotal - items.length, warnCount: items.length - blockCount, blockCount, problemCount: items.length, needsAcknowledge: blockCount > 0, canOrder: true, unmeasuredPhotos };
}
