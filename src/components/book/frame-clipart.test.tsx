import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { frameArt } from "./FrameClipart";
import { CLIPART_CATEGORIES, CLIPART_LIBRARY, FRAME_CLIPART, searchClipart } from "@/lib/book/studio";

describe("decorative frame clip art", () => {
  it("has a drawing for every registered frame, and no extras", () => {
    expect(Object.keys(frameArt).sort()).toEqual(FRAME_CLIPART.map((c) => c.id).sort());
  });

  it("has a Frames category with names, search words and unique ids library-wide", () => {
    expect(CLIPART_CATEGORIES.some((c) => c.id === "frames")).toBe(true);
    for (const c of FRAME_CLIPART) {
      expect(c.category, c.id).toBe("frames");
      expect(c.name.length, c.id).toBeGreaterThan(3);
      expect(c.tags.split(" ").length, c.id).toBeGreaterThanOrEqual(4);
    }
    const ids = CLIPART_LIBRARY.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(searchClipart("", "frames").namibia).toHaveLength(FRAME_CLIPART.length);
  });

  it("finds frames by everyday words", () => {
    expect(searchClipart("wedding frame").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["frame-heart", "frame-arch"]));
    expect(searchClipart("scrapbook").namibia.map((c) => c.id)).toEqual(expect.arrayContaining(["frame-stitched", "frame-photo-corners"]));
    expect(searchClipart("bunting").namibia.map((c) => c.id)).toEqual(["frame-bunting"]);
  });

  it("draws every frame as an svg that stays hollow (no shape fills the page) in the item, second and paper colours only", () => {
    for (const c of FRAME_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      expect(container.querySelector("svg"), c.id).not.toBeNull();
      expect(container.querySelectorAll("path, circle, ellipse, rect, line").length, c.id).toBeGreaterThan(1);
      for (const el of container.querySelectorAll("rect, circle, ellipse")) {
        const fill = el.getAttribute("fill");
        const wide = Number(el.getAttribute("width") ?? 0) > 60 || Number(el.getAttribute("r") ?? 0) > 30 || Number(el.getAttribute("rx") ?? 0) > 30;
        if (wide) expect(fill, `${c.id} centre must stay open`).toBe("none");
      }
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"], `${c.id}: ${v}`).toContain(v);
      unmount();
    }
  });

  it("lets the second colour reach every frame", () => {
    for (const c of FRAME_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      expect(container.querySelector("[fill='var(--clip-accent, currentColor)'],[stroke='var(--clip-accent, currentColor)']"), c.id).not.toBeNull();
      unmount();
    }
  });
});
