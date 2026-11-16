import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { themeArt } from "./ThemeClipart";
import { THEME_CLIPART } from "@/lib/book/studio";

describe("theme clip art drawings", () => {
  it("has a drawing for every registered piece, and no extras", () => {
    expect(Object.keys(themeArt).sort()).toEqual(THEME_CLIPART.map((c) => c.id).sort());
  });

  it("draws every piece as an svg with at least one shape", () => {
    for (const c of THEME_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      const svg = container.querySelector("svg");
      expect(svg, c.id).not.toBeNull();
      expect(svg!.querySelectorAll("path, circle, ellipse, rect, polygon").length, c.id).toBeGreaterThan(1);
      unmount();
    }
  });

  it("uses only the item colour, the second colour and the paper colour (no hard-coded colours)", () => {
    for (const c of THEME_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"], `${c.id}: ${v}`).toContain(v);
      unmount();
    }
  });

  it("lets the second colour reach lighter shapes in most pieces", () => {
    let withAccent = 0;
    for (const c of THEME_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      if (container.querySelector("[fill='var(--clip-accent, currentColor)'],[stroke='var(--clip-accent, currentColor)']")) withAccent++;
      unmount();
    }
    expect(withAccent).toBeGreaterThanOrEqual(THEME_CLIPART.length - 2);
  });
});
