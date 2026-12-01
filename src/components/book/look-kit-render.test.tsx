import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudioCoverView, StudioPageView } from "./StudioBook";
import { getDesignTemplate } from "@/lib/book/design-templates";
import { newStudioPage } from "@/lib/book/studio";

const wedding = getDesignTemplate("cream-gold-wedding")!;
const plain = getDesignTemplate("charcoal-album")!;
const cover = { ...wedding.cover, colour: "template" as const, textColour: "template" as const, title: "T", date: "", dedication: "", imageId: null };

describe("look kit in the shared renderer", () => {
  it("draws the texture class and the start art on a marked page", () => {
    const { container } = render(<StudioPageView palette={wedding.palette} images={{}} page={{ ...newStudioPage("full"), kit: "start" }} />);
    expect(container.querySelector(".nmb-kit.nmb-kit-tex-linen")).toBeTruthy();
    const art = container.querySelector("[data-kit-art='start']");
    expect(art?.getAttribute("aria-hidden")).toBe("true");
    expect(art?.querySelectorAll("svg").length).toBeGreaterThan(0);
  });
  it("keeps the texture but no art on an unmarked page", () => {
    const { container } = render(<StudioPageView palette={wedding.palette} images={{}} page={newStudioPage("full")} />);
    expect(container.querySelector(".nmb-kit")).toBeTruthy();
    expect(container.querySelector("[data-kit-art]")).toBeNull();
  });
  it("leaves a template without a kit exactly as it was", () => {
    const { container } = render(<StudioPageView palette={plain.palette} images={{}} page={{ ...newStudioPage("full"), kit: "start" }} />);
    expect(container.querySelector(".nmb-kit")).toBeNull();
    expect(container.querySelector("[data-kit-art]")).toBeNull();
  });
  it("draws cover art on the cover, and none when the cover has its own clip art", () => {
    const a = render(<StudioCoverView palette={wedding.palette} cover={cover} images={{}} binding="hardcover" />);
    expect(a.container.querySelector("[data-kit-art='cover']")).toBeTruthy();
    const b = render(<StudioCoverView palette={wedding.palette} cover={{ ...cover, items: [{ id: "x", kind: "decoration", decoration: "line", x: 10, y: 10, w: 10, h: 5, rotation: 0 }] }} images={{}} binding="hardcover" />);
    expect(b.container.querySelector("[data-kit-art]")).toBeNull();
  });
  it("is a still picture: no animation anywhere in the art", () => {
    const { container } = render(<StudioPageView palette={wedding.palette} images={{}} page={{ ...newStudioPage("full"), kit: "start" }} />);
    expect(container.innerHTML).not.toMatch(/animate|transition|@keyframes/);
  });
});
