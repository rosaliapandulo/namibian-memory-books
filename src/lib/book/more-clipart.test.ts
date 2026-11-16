import { describe, expect, it } from "vitest";
import { CLIPART_CATEGORIES, CLIPART_LIBRARY, MORE_CLIPART, searchClipart } from "./studio";

describe("Namibian life and seasonal clip art", () => {
  it("gives every piece a known category, a name and search words", () => {
    const known = new Set<string>(CLIPART_CATEGORIES.map((c) => c.id));
    for (const c of MORE_CLIPART) {
      expect(known.has(c.category), `${c.id} category`).toBe(true);
      expect(c.name.length, c.id).toBeGreaterThan(2);
      expect(c.tags.split(" ").length, `${c.id} tags`).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps ids unique across the whole library", () => {
    const ids = CLIPART_LIBRARY.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has a Namibia life section and a seasons section with enough pieces", () => {
    expect(searchClipart("", "culture").namibia.length).toBeGreaterThanOrEqual(8);
    expect(searchClipart("", "seasonal").namibia.length).toBeGreaterThanOrEqual(15);
  });

  it("finds Namibian things by everyday words", () => {
    expect(searchClipart("braai").namibia.map((c) => c.id)).toContain("braai");
    expect(searchClipart("windhoek").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["christuskirche", "namibia-map"]));
    expect(searchClipart("kokerboom").namibia.map((c) => c.id)).toEqual(["quiver-tree"]);
    expect(searchClipart("big five").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["lion", "rhino"]));
  });

  it("finds seasonal pieces by the holiday name", () => {
    const christmas = searchClipart("christmas").namibia.map((c) => c.id);
    for (const id of ["christmas-tree", "bauble", "christmas-star", "bell", "candy-cane", "stocking", "wreath", "santa-hat", "snowflake"]) expect(christmas, id).toContain(id);
    expect(searchClipart("easter").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["easter-egg", "bunny", "chick", "cross"]));
    expect(searchClipart("valentine").namibia.map((c) => c.id)).toContain("heart-arrow");
    expect(searchClipart("summer").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["ice-cream", "beach-ball", "sunglasses"]));
  });
});
