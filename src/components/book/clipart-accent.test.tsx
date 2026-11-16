import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { CLIPART_LIBRARY } from "@/lib/book/studio";

describe("clip art second colour", () => {
  it("tags the lighter shapes with the accent variable, falling back to the main colour", () => {
    const { container } = render(<NamibiaClipart id="dunes" />);
    const accented = container.querySelectorAll("[fill='var(--clip-accent, currentColor)']");
    expect(accented.length).toBeGreaterThan(0);
  });

  it("keeps paper cut-outs on the paper colour, never on the accent", () => {
    const { container } = render(<NamibiaClipart id="lighthouse" />);
    expect(container.querySelector("[fill='var(--studio-paper)']")).not.toBeNull();
  });

  it("renders every piece without crashing", () => {
    for (const c of CLIPART_LIBRARY) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      expect(container.querySelector("svg"), c.id).not.toBeNull();
      unmount();
    }
  });
});
