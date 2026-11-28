import { describe, expect, it } from "vitest";
import { PLACEHOLDER_WORDS, isSampleOnlyText, placeholderCaption, placeholderForItem } from "./placeholder-words";
import type { CoverItem } from "./studio";

const text = (t: string, o: Partial<CoverItem> = {}): CoverItem => ({ id: "x", kind: "text", x: 10, y: 10, w: 50, h: 10, rotation: 0, text: t, size: 3.4, ...o });

describe("placeholder words", () => {
  it("are short, plain, and never a sample story or a caption about a sample picture", () => {
    for (const [kind, words] of Object.entries(PLACEHOLDER_WORDS)) {
      expect(words.length, kind).toBeGreaterThan(5);
      expect(words.length, kind).toBeLessThan(90);
      expect(words, kind).not.toMatch(/[—–!]/);
      expect(words, kind).not.toMatch(/Namibia|Spitzkoppe|Kolmanskop|Swakopmund|Deadvlei|AI|sample|candles|grandmother/i);
    }
  });
  it("gives a caption for a layout that has a caption place, and nothing for one that has none", () => {
    expect(placeholderCaption("full-caption")).toBe(PLACEHOLDER_WORDS.caption);
    expect(placeholderCaption("framed")).toBe(PLACEHOLDER_WORDS.caption);
    expect(placeholderCaption("one-story")).toBe(PLACEHOLDER_WORDS.story);
    expect(placeholderCaption("text")).toBe(PLACEHOLDER_WORDS.story);
    expect(placeholderCaption("quote-photo")).toBe(PLACEHOLDER_WORDS.quote);
    expect(placeholderCaption("title-page")).toBe(PLACEHOLDER_WORDS.title);
    expect(placeholderCaption("two-columns")).toBe("");
    expect(placeholderCaption("full")).toBe("");
  });
  it("turns a sample text box into one generic line by its kind", () => {
    expect(placeholderForItem(text("Looking through the album", { size: 6.6 }))).toBe(PLACEHOLDER_WORDS.heading);
    expect(placeholderForItem(text("ABOUT THIS BOOK", { size: 2.4, letterSpacing: 0.26 }))).toBe(PLACEHOLDER_WORDS.label);
    expect(placeholderForItem(text("Every page here shows how a picture and a few words can sit together, side by side.", { h: 30 }))).toBe(PLACEHOLDER_WORDS.story);
    expect(placeholderForItem(text("The old album, open between them.", { size: 2.7 }))).toBe(PLACEHOLDER_WORDS.caption);
    expect(placeholderForItem(text("Fish River\nSpitzkoppe\nKolmanskop"))).toBe(`${PLACEHOLDER_WORDS.listLine}\n${PLACEHOLDER_WORDS.listLine}\n${PLACEHOLDER_WORDS.listLine}`);
  });
  it("drops page-number lists and sample or AI notes instead of replacing them", () => {
    expect(placeholderForItem(text("2\n4\n5\n9\n10"))).toBeNull();
    expect(isSampleOnlyText("A SAMPLE MAGAZINE")).toBe(true);
    expect(isSampleOnlyText("Made with AI")).toBe(true);
    expect(isSampleOnlyText("The pictures in this book were made with AI, to show what a book can look like.")).toBe(true);
    expect(isSampleOnlyText("ABOUT THESE PICTURES")).toBe(true);
    expect(isSampleOnlyText("Our first dance")).toBe(false);
    expect(placeholderForItem(text("Made with AI", { size: 8 }))).toBeNull();
  });
});
