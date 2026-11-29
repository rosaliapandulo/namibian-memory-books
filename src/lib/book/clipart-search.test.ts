import { describe, expect, it } from "vitest";
import { CLIPART_CATEGORIES, COVER_DECORATIONS, CLIPART_LIBRARY, searchClipart } from "./studio";

describe("clip art search", () => {
  it("shows everything with no query and the all category", () => {
    const all = searchClipart("", "all");
    expect(all.namibia).toHaveLength(CLIPART_LIBRARY.length);
    expect(all.shapes).toHaveLength(COVER_DECORATIONS.length);
  });

  it("finds a place by a word in its name or tags, ignoring case", () => {
    expect(searchClipart("ELEPHANT").namibia.map((c) => c.id)).toEqual(["elephant", "open-african-safari", "kids-elephant"]);
    expect(searchClipart("luderitz").namibia.map((c) => c.id)).toEqual(["ghost-house"]);
    expect(searchClipart("desert").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["dunes", "dead-tree", "welwitschia"]));
  });

  it("finds a place typed with accents, as it is written in Namibia", () => {
    expect(searchClipart("Lüderitz").namibia.map((c) => c.id)).toEqual(["ghost-house"]);
  });

  it("needs every word to match", () => {
    expect(searchClipart("tree etosha").namibia).toHaveLength(0);
    expect(searchClipart("deadvlei tree").namibia.map((c) => c.id)).toEqual(["dead-tree"]);
  });

  it("finds simple shapes by their related words", () => {
    expect(searchClipart("love").shapes).toEqual(["heart"]);
    expect(searchClipart("travel").shapes).toEqual(["compass"]);
  });

  it("limits to a category", () => {
    expect(searchClipart("", "wildlife").namibia.map((c) => c.id)).toEqual(["elephant", "oryx", "flamingo", "ostrich", "meerkat", "cheetah", "giraffe", "zebra", "fish-eagle", "kudu", "lion", "rhino", "open-african-safari", "line-oryx"]);
    expect(searchClipart("national animal").namibia.map((c) => c.id)).toEqual(["oryx"]);
    expect(searchClipart("", "wildlife").shapes).toHaveLength(0);
    expect(searchClipart("", "shapes").namibia).toHaveLength(0);
    expect(searchClipart("", "shapes").shapes).toHaveLength(COVER_DECORATIONS.length);
  });

  it("gives every Namibia piece a category that exists in the category list", () => {
    const ids = new Set<string>(CLIPART_CATEGORIES.map((c) => c.id));
    for (const c of CLIPART_LIBRARY) expect(ids.has(c.category), c.id).toBe(true);
  });

  it("returns nothing for a word that matches nothing", () => {
    const none = searchClipart("zzzz");
    expect(none.namibia).toHaveLength(0);
    expect(none.shapes).toHaveLength(0);
  });
});
