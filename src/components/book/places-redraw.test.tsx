import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";

const PLACES = ["dunes", "dead-tree", "canyon", "shipwreck", "lighthouse", "arch", "ghost-house", "welwitschia", "baobab"] as const;
const ALLOWED = ["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"];

describe("richer Namibian place drawings", () => {
  it("builds each place from several layers, with the second colour and lighter layers", () => {
    for (const id of PLACES) {
      const { container, unmount } = render(<NamibiaClipart id={id} />);
      expect(container.querySelectorAll("path, circle, ellipse, rect").length, id).toBeGreaterThanOrEqual(6);
      expect(container.querySelector("[fill='var(--clip-accent, currentColor)']"), `${id} second colour`).not.toBeNull();
      expect(container.querySelector("[opacity]"), `${id} lighter layers`).not.toBeNull();
      unmount();
    }
  });

  it("keeps every colour recolourable: item colour, second colour or paper only", () => {
    for (const id of PLACES) {
      const { container, unmount } = render(<NamibiaClipart id={id} />);
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(ALLOWED, `${id}: ${v}`).toContain(v);
      unmount();
    }
  });
});
