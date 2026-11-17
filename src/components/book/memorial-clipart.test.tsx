import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { memorialArt } from "./MemorialClipart";
import { CLIPART_LIBRARY, MEMORIAL_CLIPART, searchClipart } from "@/lib/book/studio";

describe("memorial clip art", () => {
  it("has ten pieces, each with a drawing, a unique id and the memorial category", () => {
    expect(MEMORIAL_CLIPART).toHaveLength(10);
    expect(Object.keys(memorialArt).sort()).toEqual(MEMORIAL_CLIPART.map((c) => c.id).sort());
    for (const c of MEMORIAL_CLIPART) {
      expect(c.category).toBe("memorial");
      expect(CLIPART_LIBRARY.filter((x) => x.id === c.id), c.id).toHaveLength(1);
    }
  });

  it("draws every piece with only the item colour, the second colour and the paper colour", () => {
    let withAccent = 0;
    for (const c of MEMORIAL_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      expect(container.querySelectorAll("path, circle, ellipse, rect").length, c.id).toBeGreaterThan(1);
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"], `${c.id}: ${v}`).toContain(v);
      if (colours.includes("var(--clip-accent, currentColor)")) withAccent++;
      unmount();
    }
    expect(withAccent).toBe(MEMORIAL_CLIPART.length);
  });

  it("is found by search", () => {
    const ids = (q: string) => searchClipart(q, "memorial").namibia.map((c) => c.id);
    expect(ids("lantern")).toContain("mrl-lantern");
    expect(ids("peace")).toEqual(expect.arrayContaining(["mrl-lily", "mrl-sprig", "mrl-feather"]));
    expect(ids("memorial")).toEqual(expect.arrayContaining(MEMORIAL_CLIPART.map((c) => c.id)));
  });
});
