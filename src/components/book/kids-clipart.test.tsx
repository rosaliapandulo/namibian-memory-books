import { render } from "@testing-library/react";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { kidsArt } from "./KidsClipart";
import { KIDS_ART, KIDS_CLIPART, kidsArtBytes, kidsArtMarkup } from "@/lib/book/kids-clipart";
import { CLIPART_CATEGORIES, CLIPART_LIBRARY, isNamibiaClipart, searchClipart } from "@/lib/book/studio";

describe("kids clip art", () => {
  it("has 24 pieces, each with a drawing, a name, search words and a unique id", () => {
    expect(KIDS_CLIPART).toHaveLength(24);
    expect(Object.keys(KIDS_ART).sort()).toEqual(KIDS_CLIPART.map((c) => c.id).sort());
    expect(Object.keys(kidsArt).sort()).toEqual(KIDS_CLIPART.map((c) => c.id).sort());
    const ids = CLIPART_LIBRARY.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of KIDS_CLIPART) {
      expect(c.category).toBe("kids");
      expect(c.name.length, c.id).toBeGreaterThan(3);
      expect(c.tags.split(" ").length, c.id).toBeGreaterThanOrEqual(5);
      expect(isNamibiaClipart(c.id)).toBe(true);
    }
    const wanted = ["sun", "moon", "star", "cloud", "rainbow", "heart", "flower", "tree", "house", "bird", "fish", "butterfly", "cat", "dog", "bear", "elephant", "giraffe", "zebra", "springbok", "meerkat", "ostrich", "baobab", "football", "balloon"];
    expect(KIDS_CLIPART.map((c) => c.id.replace("kids-", "")).sort()).toEqual([...wanted].sort());
  });

  it("is a Kids category in the picker, found by everyday words", () => {
    expect(CLIPART_CATEGORIES.some((c) => c.id === "kids" && c.name === "Kids")).toBe(true);
    expect(searchClipart("", "kids").namibia).toHaveLength(24);
    expect(searchClipart("safari").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["kids-giraffe", "kids-zebra", "kids-elephant"]));
    expect(searchClipart("kitten").namibia.map((c) => c.id)).toEqual(["kids-cat"]);
  });

  it("keeps every piece under 400 bytes and the whole pack under 24 KB raw and 12 KB gzipped", () => {
    expect(KIDS_CLIPART.filter((c) => kidsArtBytes(c.id) >= 400).map((c) => `${c.id} ${kidsArtBytes(c.id)}`)).toEqual([]);
    const all = KIDS_CLIPART.map((c) => KIDS_ART[c.id]).join("");
    expect(all.length).toBeLessThan(24 * 1024);
    expect(gzipSync(all).length).toBeLessThan(12 * 1024);
  });

  it("draws every piece as shapes in the item colour, and recolours it", () => {
    for (const c of KIDS_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} className="size-10" style={{ color: "rgb(200, 60, 40)" }} />);
      const svg = container.querySelector("svg")!;
      expect(svg, c.id).not.toBeNull();
      expect(svg.getAttribute("viewBox")).toBe("0 0 100 100");
      expect(svg.querySelectorAll("path, circle, ellipse, rect").length, c.id).toBeGreaterThan(1);
      // The piece takes the item colour: the svg fills with currentColor and no shape is fixed to a colour of its own.
      expect(svg.getAttribute("fill")).toBe("currentColor");
      expect(svg.style.color).toBe("rgb(200, 60, 40)");
      const colours = [...svg.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const col of colours) expect(col, `${c.id} uses ${col}`).toMatch(/^(currentColor|var\(--studio-paper\)|var\(--clip-accent,currentColor\))$/);
      unmount();
    }
  });

  it("has no stray tokens, no scripts and no ids that could clash when pieces are placed twice", () => {
    for (const c of KIDS_CLIPART) {
      const m = kidsArtMarkup(c.id);
      expect(m, c.id).not.toMatch(/@[pa]\b|<script|on[a-z]+=|\bid=|href=/i);
      expect(m.startsWith('<g stroke-linecap="round"'), c.id).toBe(true);
    }
  });

  it("never fills the whole canvas (no background square) and stays inside it", () => {
    for (const c of KIDS_CLIPART) {
      const nums = [...KIDS_ART[c.id].matchAll(/(?:cx|cy|x|y)="(-?[\d.]+)"/g)].map((n) => Number(n[1]));
      for (const n of nums) { expect(n, c.id).toBeGreaterThanOrEqual(0); expect(n, c.id).toBeLessThanOrEqual(100); }
      expect(KIDS_ART[c.id], c.id).not.toMatch(/<rect[^>]*width="100"/);
    }
  });
});
