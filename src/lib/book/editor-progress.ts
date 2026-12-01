import { checkPrintContract } from "@/lib/print/issues";
import type { StudioDesign } from "./studio";

export type EditorProgress = {
  /** Cover has a real photo (or is a words-only cover) and shows no sample picture. */
  coverDone: boolean;
  pages: number;
  pagesFilled: number;
  /** The cover counts as one part and each page as one part. */
  done: number;
  total: number;
  percent: number;
  /** Plain words, for example "Cover and 6 of 20 pages filled". */
  label: string;
};

/**
 * How much of the book has something on it. It uses the same print checks as the pre-flight (empty page, sample
 * picture, missing cover photo), so it never says more than those checks know. It does not say the book is ready to order.
 */
export function editorProgress(design: StudioDesign): EditorProgress {
  const issues = checkPrintContract(design, {});
  const coverDone = !issues.some((i) => i.pageId === "front" && (i.rule === "missing-cover-photo" || i.rule === "sample-picture"));
  const unfilled = new Set(issues.filter((i) => (i.rule === "empty-page" || i.rule === "sample-picture") && i.pageId && i.pageId !== "front" && i.pageId !== "back").map((i) => i.pageId));
  const pages = design.pages.length;
  const pagesFilled = design.pages.filter((p) => !unfilled.has(p.id)).length;
  const total = pages + 1;
  const done = pagesFilled + (coverDone ? 1 : 0);
  const percent = Math.round((done / total) * 100);
  const pageWords = pages === 0 ? "No pages added yet"
    : pagesFilled === pages ? `all ${pages} page${pages === 1 ? "" : "s"} filled`
    : `${pagesFilled} of ${pages} page${pages === 1 ? "" : "s"} filled`;
  const label = pages === 0 ? (coverDone ? "Cover filled. No pages added yet" : "Cover needs a photo. No pages added yet")
    : coverDone ? `Cover and ${pageWords}` : `Cover needs a photo. ${pageWords[0]!.toUpperCase()}${pageWords.slice(1)}`;
  return { coverDone, pages, pagesFilled, done, total, percent, label };
}
