import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { graduationArt } from "./GraduationClipart";
import { CLIPART_LIBRARY, GRADUATION_CLIPART, searchClipart } from "@/lib/book/studio";

describe("graduation clip art", () => {
  it("has ten pieces, each with a drawing, a unique id and the graduation category", () => {
    expect(GRADUATION_CLIPART).toHaveLength(10);
    expect(Object.keys(graduationArt).sort()).toEqual(GRADUATION_CLIPART.map((c) => c.id).sort());
    for (const c of GRADUATION_CLIPART) {
      expect(c.category).toBe("graduation");
      expect(CLIPART_LIBRARY.filter((x) => x.id === c.id), c.id).toHaveLength(1);
    }
  });

  it("draws every piece with only the item colour, the second colour and the paper colour", () => {
    let withAccent = 0;
    for (const c of GRADUATION_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      expect(container.querySelectorAll("path, circle, ellipse, rect").length, c.id).toBeGreaterThan(1);
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"], `${c.id}: ${v}`).toContain(v);
      if (colours.includes("var(--clip-accent, currentColor)")) withAccent++;
      unmount();
    }
    expect(withAccent).toBe(GRADUATION_CLIPART.length);
  });

  it("is found by search", () => {
    const ids = (q: string) => searchClipart(q, "graduation").namibia.map((c) => c.id);
    expect(ids("trophy")).toContain("grad-trophy");
    expect(ids("winner")).toEqual(expect.arrayContaining(["grad-rosette", "grad-podium"]));
    expect(ids("graduation")).toEqual(expect.arrayContaining(GRADUATION_CLIPART.map((c) => c.id)));
  });
});
