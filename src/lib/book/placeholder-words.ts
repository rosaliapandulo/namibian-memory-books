import { getLayout } from "./layouts";
import type { CoverItem } from "./studio";
import type { LayoutId } from "./types";

/**
 * Generic words a customer can edit. They are put in the text places of a template when the customer's book already has photos,
 * so a page is never empty and never tells the sample story or describes a sample picture. One line per kind of page.
 */
export const PLACEHOLDER_WORDS = {
  caption: "A moment we want to keep.",
  story: "A day we want to remember. Who was there, and what made it special?",
  title: "Our story",
  heading: "A day we want to remember.",
  label: "A FEW WORDS",
  quote: "Words we want to keep.",
  listLine: "Add a line here",
} as const;

/** Words that only make sense on the sample: they mention AI or the sample itself. They are removed, not replaced. */
export const isSampleOnlyText = (text: string): boolean => /\bAI\b|\bsamples?\b|generated|these pictures|invented/i.test(text);

/** The words for a page's own caption or text area, by what its layout is for. Empty when the layout has no place for words. */
export function placeholderCaption(layoutId: LayoutId): string {
  if (layoutId === "title-page") return PLACEHOLDER_WORDS.title;
  if (layoutId === "quote-photo") return PLACEHOLDER_WORDS.quote;
  if (layoutId === "text" || layoutId === "full-text" || layoutId === "one-story" || layoutId === "multi-story") return PLACEHOLDER_WORDS.story;
  return getLayout(layoutId).text ? PLACEHOLDER_WORDS.caption : "";
}

/**
 * The generic words for one text box of a sample page, chosen by how the box looks (big heading, small label, a list, a block of
 * words, a short line). `null` means the box is left out: a list of page numbers, or a note that is only about the sample.
 */
export function placeholderForItem(item: CoverItem): string | null {
  const text = (item.text ?? "").trim();
  if (!text || isSampleOnlyText(text)) return null;
  if (/^[\d\s]+$/.test(text)) return null;
  const lines = text.split("\n").length;
  if (lines >= 3) return Array.from({ length: Math.min(lines, 5) }, () => PLACEHOLDER_WORDS.listLine).join("\n");
  const size = item.size ?? 3.4;
  if (size >= 5.5) return PLACEHOLDER_WORDS.heading;
  if (size <= 3 && (item.letterSpacing ?? 0) >= 0.2) return PLACEHOLDER_WORDS.label;
  if (text.length > 60 || item.h >= 20) return PLACEHOLDER_WORDS.story;
  return PLACEHOLDER_WORDS.caption;
}
