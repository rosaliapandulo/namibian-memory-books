import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { familyArt } from "./FamilyClipart";
import { CLIPART_LIBRARY, FAMILY_CLIPART, searchClipart } from "@/lib/book/studio";

describe("family clip art", () => {
  it("has ten pieces, each with a drawing, a unique id and the family category", () => {
    expect(FAMILY_CLIPART).toHaveLength(10);
    expect(Object.keys(familyArt).sort()).toEqual(FAMILY_CLIPART.map((c) => c.id).sort());
    for (const c of FAMILY_CLIPART) {
      expect(c.category).toBe("family");
      expect(CLIPART_LIBRARY.filter((x) => x.id === c.id), c.id).toHaveLength(1);
    }
  });

  it("draws every piece with only the item colour, the second colour and the paper colour", () => {
    let withAccent = 0;
    for (const c of FAMILY_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      expect(container.querySelectorAll("path, circle, ellipse, rect").length, c.id).toBeGreaterThan(1);
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"], `${c.id}: ${v}`).toContain(v);
      if (colours.includes("var(--clip-accent, currentColor)")) withAccent++;
      unmount();
    }
    expect(withAccent).toBe(FAMILY_CLIPART.length);
  });

  it("is found by search", () => {
    const ids = (q: string) => searchClipart(q, "family").namibia.map((c) => c.id);
    expect(ids("braai")).toContain("fam-braai");
    expect(ids("kids")).toEqual(expect.arrayContaining(["fam-swing", "fam-kite", "fam-bike"]));
    expect(ids("family")).toEqual(expect.arrayContaining(FAMILY_CLIPART.map((c) => c.id)));
  });
});
