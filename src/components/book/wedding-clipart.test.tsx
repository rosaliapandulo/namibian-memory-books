import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { weddingArt } from "./WeddingClipart";
import { CLIPART_LIBRARY, WEDDING_CLIPART, searchClipart } from "@/lib/book/studio";

describe("wedding clip art", () => {
  it("has ten pieces, each with a drawing, a unique id and the wedding category", () => {
    expect(WEDDING_CLIPART).toHaveLength(10);
    expect(Object.keys(weddingArt).sort()).toEqual(WEDDING_CLIPART.map((c) => c.id).sort());
    for (const c of WEDDING_CLIPART) {
      expect(c.category).toBe("wedding");
      expect(CLIPART_LIBRARY.filter((x) => x.id === c.id), c.id).toHaveLength(1);
    }
  });

  it("draws every piece with only the item colour, the second colour and the paper colour", () => {
    let withAccent = 0;
    for (const c of WEDDING_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      expect(container.querySelectorAll("path, circle, ellipse, rect").length, c.id).toBeGreaterThan(1);
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"], `${c.id}: ${v}`).toContain(v);
      if (colours.includes("var(--clip-accent, currentColor)")) withAccent++;
      unmount();
    }
    expect(withAccent).toBe(WEDDING_CLIPART.length);
  });

  it("is found by search", () => {
    const ids = (q: string) => searchClipart(q, "wedding").namibia.map((c) => c.id);
    expect(ids("cake")).toContain("wed-cake");
    expect(ids("bride")).toEqual(expect.arrayContaining(["wed-dress", "wed-tiara"]));
    expect(ids("lock")).toContain("wed-lock");
  });
});
