import { describe, expect, it } from "vitest";
import { BOOK_THEMES } from "./themes";
import { CLIPART_CATEGORIES, CLIPART_LIBRARY, THEME_CLIPART, clipartCategoryForTheme, isNamibiaClipart, searchClipart } from "./studio";

describe("theme clip art library", () => {
  it("has a unique id for every piece in the whole library", () => {
    const ids = CLIPART_LIBRARY.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every themed piece a category that exists, and a name and search words", () => {
    const known = new Set<string>(CLIPART_CATEGORIES.map((c) => c.id));
    for (const c of THEME_CLIPART) {
      expect(known.has(c.category), `${c.id} category`).toBe(true);
      expect(c.name.length, `${c.id} name`).toBeGreaterThan(2);
      expect(c.tags.split(" ").length, `${c.id} tags`).toBeGreaterThanOrEqual(3);
    }
  });

  it("has at least three pieces for every book-theme category", () => {
    for (const cat of ["baby", "birthday", "wedding", "graduation", "family", "travel", "friends", "memorial", "memories"] as const) {
      expect(searchClipart("", cat).namibia.length, cat).toBeGreaterThanOrEqual(3);
    }
  });

  it("opens the picker on a matching category for every book theme", () => {
    const known = new Set<string>(CLIPART_CATEGORIES.map((c) => c.id));
    for (const theme of BOOK_THEMES) {
      const cat = clipartCategoryForTheme(theme.id);
      expect(known.has(cat), theme.id).toBe(true);
      expect(cat, `${theme.id} should not fall back to All`).not.toBe("all");
    }
    expect(clipartCategoryForTheme(undefined)).toBe("all");
    expect(clipartCategoryForTheme("not-a-theme")).toBe("all");
  });

  it("finds themed pieces by search, across categories", () => {
    expect(searchClipart("baby bottle").namibia.map((c) => c.id)).toContain("bottle");
    expect(searchClipart("graduation").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["grad-cap", "diploma"]));
    expect(searchClipart("remembrance").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["candle", "butterfly", "dove"]));
    expect(searchClipart("safari").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["elephant", "safari-truck"]));
  });

  it("treats themed pieces as clip art when drawing an item", () => {
    expect(isNamibiaClipart("cake")).toBe(true);
    expect(isNamibiaClipart("elephant")).toBe(true);
    expect(isNamibiaClipart("heart")).toBe(false);
    expect(isNamibiaClipart(undefined)).toBe(false);
  });
});
