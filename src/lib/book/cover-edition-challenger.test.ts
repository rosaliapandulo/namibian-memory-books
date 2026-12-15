import { createElement } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DESIGN_TEMPLATES,
  applyDesignTemplate,
  coverEditionsFor,
  getDesignTemplate,
  hasCustomStyling,
  selectCoverDesign,
  templateLinkId,
  withCoverArt,
  withCoverEdition,
  type DesignTemplate,
} from "./design-templates";
import { catalogTemplate } from "./template-catalog";
import { migrateStudio, type StudioDesign } from "./studio";
import { useSpringCarousel } from "./spring-carousel";
import { StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { StudioCoverDisplay } from "@/components/book/StudioBook";
import { BOOK_THEMES, themeForTemplate } from "./themes";

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset["motion"];
});

/* --- Colour contrast helper (matches src/styles.contrast.test.ts) --- */
type RGB = [number, number, number];
function oklchToRgb(l: number, c: number, hDeg: number): RGB {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return lin.map((v) => Math.min(1, Math.max(0, v))) as RGB;
}
function toLinear(value: string): RGB {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1]!, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    }) as RGB;
  }
  const ok = v.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (ok) return oklchToRgb(Number(ok[1]), Number(ok[2]), Number(ok[3]));
  throw new Error(`cannot parse colour "${value}"`);
}
function luminance(value: string): number {
  const [r, g, b] = toLinear(value);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("Probe 1: Exhaustive 16-template × CoverEdition round-trips", () => {
  it("every one of the 16 templates has physical CoverEditions that round-trip through linkId, getDesignTemplate, catalogTemplate, selectCoverDesign, and StudioTemplatePreview", () => {
    expect(DESIGN_TEMPLATES).toHaveLength(16);

    for (const base of DESIGN_TEMPLATES) {
      const editions = coverEditionsFor(base);
      expect(editions.length, `${base.id} should have >=2 editions`).toBeGreaterThanOrEqual(2);
      const occasionId = themeForTemplate(base.id)?.id ?? BOOK_THEMES[0]!.id;

      for (const ed of editions) {
        const editioned = withCoverEdition(base, ed.id);
        expect(editioned, `${base.id}~ed:${ed.id}`).toBeDefined();
        expect(editioned!.coverEdition).toBe(ed.id);
        expect(editioned!.activeArt).toBeUndefined();
        expect(editioned!.cover.style).not.toBe("minimal");
        expect(
          editioned!.cover.items?.some((i) => i.decoration?.startsWith("wc-")),
          `${base.id}~ed:${ed.id} should not inject wc-* items`,
        ).toBeFalsy();

        const linkId = templateLinkId(editioned!);
        expect(linkId).toBe(`${base.id}~ed:${ed.id}`);

        const viaGet = getDesignTemplate(linkId);
        const viaCat = catalogTemplate(linkId, {});
        expect(viaGet, `getDesignTemplate(${linkId})`).toBeDefined();
        expect(viaCat, `catalogTemplate(${linkId})`).toBeDefined();
        expect(viaGet!.coverEdition).toBe(ed.id);
        expect(viaCat!.coverEdition).toBe(ed.id);
        expect(viaCat!.cover.style).toBe(editioned!.cover.style);
        expect(viaCat!.palette).toEqual(editioned!.palette);

        // Apply onto fresh draft
        const fresh = migrateStudio({ title: editioned!.name, order: [], layouts: [] });
        const appliedFresh = selectCoverDesign(fresh, editioned!, occasionId, []);
        expect(appliedFresh.templateId).toBe(base.id);
        expect(appliedFresh.coverEdition).toBe(ed.id);
        expect(appliedFresh.front.style).toBe(editioned!.cover.style);
        expect(appliedFresh.palette).toEqual(editioned!.palette);
        expect(hasCustomStyling(appliedFresh)).toBe(false);

        // Apply onto existing saved draft with uploaded photos, custom title, interior edits, and prior activeArt painting
        const paintedTravel = withCoverArt(getDesignTemplate("dune-red-travel")!, "sossusvlei")!;
        const existingBase = selectCoverDesign(
          migrateStudio({ title: "My Family Memories", order: ["p1", "p2", "p3"], layouts: [1, 2] }),
          paintedTravel,
          "travel",
          ["p1", "p2", "p3"],
        );
        const customerSticker = {
          id: "user-sticker-1",
          kind: "decoration" as const,
          decoration: "heart" as const,
          colour: "ivory" as const,
          x: 12,
          y: 12,
          w: 10,
          h: 10,
          rotation: 0,
        };
        const existing: StudioDesign = {
          ...existingBase,
          front: {
            ...existingBase.front,
            subtitle: "Windhoek 2026",
            items: [...(existingBase.front.items ?? []), customerSticker],
          },
          pages: existingBase.pages.map((pg, i) =>
            i === 0 ? { ...pg, text: "Custom caption kept", background: "sage" } : pg,
          ),
        };

        const switched = selectCoverDesign(existing, editioned!, occasionId, ["p1", "p2", "p3"]);
        expect(switched.templateId).toBe(base.id);
        expect(switched.coverEdition).toBe(ed.id);
        expect(switched.front.title).toBe("My Family Memories");
        expect(switched.front.style).toBe(editioned!.cover.style);
        expect(switched.pages).toEqual(existing.pages);
        // Prior *-art / *-line painting stripped, customer item preserved
        expect(switched.front.items?.some((i) => i.id.endsWith("-art") || i.id.endsWith("-line"))).toBe(false);
        expect(switched.front.items?.some((i) => i.id === "user-sticker-1")).toBe(true);

        // Reselecting base "photo" edition clears coverEdition while keeping pages
        const reverted = selectCoverDesign(switched, base, occasionId, ["p1", "p2", "p3"]);
        expect("coverEdition" in reverted).toBe(false);
        expect(reverted.templateId).toBe(base.id);
        expect(reverted.front.style).toBe(base.cover.style);
        expect(reverted.pages).toEqual(existing.pages);

        // Render via StudioTemplatePreview
        const { container, unmount } = render(
          createElement(StudioTemplatePreview, { template: editioned! }),
        );
        const book3d = container.querySelector('.studio-book-3d[data-material-binding="hardcover"]');
        expect(book3d).not.toBeNull();
        expect(container.querySelector(".studio-book-backboard")).toHaveAttribute("aria-hidden", "true");
        expect(container.querySelector(".studio-book-pages")).toHaveAttribute("aria-hidden", "true");
        expect(container.querySelector(".studio-book-pages-bottom")).toHaveAttribute("aria-hidden", "true");
        expect(container.querySelector(".studio-book-hinge")).toHaveAttribute("aria-hidden", "true");
        expect(container.querySelector(".studio-book-sheen")).toHaveAttribute("aria-hidden", "true");
        expect(container.querySelector(".studio-cover-photo img")).not.toBeNull();
        expect(container.querySelector(`[data-testid="cover-art"]`)).toBeNull();
        unmount();
      }
    }
  });
});

describe("Probe 2: WCAG AA (4.5:1) contrast on every CoverEdition cover colour + text colour", () => {
  it("reports any CoverEdition whose coverText on cover colour falls below WCAG AA 4.5:1", () => {
    const failures: string[] = [];
    for (const base of DESIGN_TEMPLATES) {
      for (const ed of coverEditionsFor(base)) {
        const applied = withCoverEdition(base, ed.id)!;
        const r = contrastRatio(applied.palette.coverText, applied.palette.cover);
        if (r < 4.5) {
          failures.push(
            `${base.id}~ed:${ed.id} (${ed.label}, style=${applied.cover.style}): ratio=${r.toFixed(2)}:1 fg=${applied.palette.coverText} bg=${applied.palette.cover}`,
          );
        }
      }
    }
    expect(failures).toEqual([]);
  });
});

describe("Probe 3: migrateStudio & malformed ~ed: / activeArt edge cases", () => {
  it("migrateStudio preserves coverEdition when set and omits it when absent", () => {
    const withEd: StudioDesign = {
      ...migrateStudio({ title: "Test", order: ["a"], layouts: [1] }),
      templateId: "cream-gold-wedding",
      coverEdition: "champagne-linen",
    };
    const migratedWith = migrateStudio({ title: "Test", order: ["a"], layouts: [1], studio: withEd });
    expect(migratedWith.coverEdition).toBe("champagne-linen");

    const withoutEd = migrateStudio({ title: "Test", order: ["a"], layouts: [1] });
    const migratedWithout = migrateStudio({ title: "Test", order: ["a"], layouts: [1], studio: withoutEd });
    expect("coverEdition" in migratedWithout).toBe(false);
  });

  it("rejects nonexistent and malformed ~ed: link IDs cleanly", () => {
    expect(getDesignTemplate("cream-gold-wedding~ed:nonexistent")).toBeUndefined();
    expect(catalogTemplate("cream-gold-wedding~ed:nonexistent", {})).toBeUndefined();
    expect(getDesignTemplate("cream-gold-wedding~ed:")).toBeUndefined();
    expect(catalogTemplate("cream-gold-wedding~ed:", {})).toBeUndefined();
    expect(getDesignTemplate("~ed:champagne-linen")).toBeUndefined();
    expect(catalogTemplate("~ed:champagne-linen", {})).toBeUndefined();
    expect(getDesignTemplate("nonexistent~ed:champagne-linen")).toBeUndefined();
    expect(catalogTemplate("nonexistent~ed:champagne-linen", {})).toBeUndefined();
    // Multiple ~ed: segments must be rejected, not silently truncated
    expect(getDesignTemplate("cream-gold-wedding~ed:champagne-linen~ed:extra")).toBeUndefined();
    expect(catalogTemplate("cream-gold-wedding~ed:champagne-linen~ed:extra", {})).toBeUndefined();
  });

  it("switching from withCoverEdition back to withCoverArt clears coverEdition so templateLinkId encodes the art", () => {
    const base = getDesignTemplate("dune-red-travel")!;
    const ed = withCoverEdition(base, "sossusvlei")!;
    const art = withCoverArt(ed, "deadvlei")!;
    expect(art.activeArt).toBe("deadvlei");
    expect(art.coverEdition).toBeUndefined();
    expect(templateLinkId(art)).toBe("cover-deadvlei");
  });
});

describe("Probe 4: Spring carousel pointer, clamping, interruption, reduced-motion, and rAF cleanup", () => {
  function CarouselHarness(props: Parameters<typeof useSpringCarousel>[0]) {
    const { stageRef, triggerStep, stageProps } = useSpringCarousel(props);
    return createElement(
      "div",
      null,
      createElement(
        "div",
        { ref: stageRef, "data-testid": "stage", ...stageProps },
        createElement(
          "button",
          { type: "button", "data-testid": "inner-btn", onClick: () => props.onStep(99) },
          "Open",
        ),
      ),
      createElement(
        "button",
        { type: "button", "data-testid": "step-next", onClick: () => triggerStep(1) },
        "Next",
      ),
    );
  }

  function pointer(el: Element, type: string, x: number, y = 100, pointerId = 1) {
    const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
    fireEvent(el, Object.assign(ev, { pointerId, pointerType: "touch", isPrimary: true }));
  }

  it("rubber-bands when itemCount <= 1 or wrap=false at boundary and never calls onStep", () => {
    const onStep = vi.fn();
    const { getByTestId, rerender } = render(
      createElement(CarouselHarness, { itemCount: 0, onStep }),
    );
    const stage = getByTestId("stage");
    pointer(stage, "pointerdown", 200);
    pointer(stage, "pointermove", 50);
    pointer(stage, "pointerup", 50);
    expect(onStep).not.toHaveBeenCalled();

    rerender(createElement(CarouselHarness, { itemCount: 1, onStep }));
    pointer(stage, "pointerdown", 200);
    pointer(stage, "pointermove", 20);
    const during = Number(stage.style.getPropertyValue("--drag-offset"));
    expect(Math.abs(during)).toBeGreaterThan(0);
    expect(Math.abs(during)).toBeLessThan(0.55);
    pointer(stage, "pointerup", 20);
    expect(onStep).not.toHaveBeenCalled();

    rerender(
      createElement(CarouselHarness, {
        itemCount: 3,
        wrap: false,
        canPrev: false,
        canNext: false,
        onStep,
      }),
    );
    pointer(stage, "pointerdown", 200);
    pointer(stage, "pointermove", 50);
    const clampedNext = Number(stage.style.getPropertyValue("--drag-offset"));
    expect(Math.abs(clampedNext)).toBeLessThan(0.55);
    pointer(stage, "pointerup", 50);
    expect(onStep).not.toHaveBeenCalled();
  });

  it("does not swallow subsequent keyboard click after pointercancel", () => {
    const onStep = vi.fn();
    const { getByTestId } = render(createElement(CarouselHarness, { itemCount: 3, onStep }));
    const stage = getByTestId("stage");
    const innerBtn = getByTestId("inner-btn");

    pointer(stage, "pointerdown", 200);
    pointer(stage, "pointermove", 150);
    expect(stage.dataset["dragging"]).toBe("true");
    pointer(stage, "pointercancel", 150);
    expect(stage.dataset["dragging"]).toBeUndefined();
    expect(onStep).not.toHaveBeenCalled();

    // User immediately activates inner button via keyboard (no pointerdown precedes click)
    fireEvent.click(innerBtn);
    expect(onStep).toHaveBeenCalledWith(99);
  });

  it("interrupts active settle rAF on new pointerdown and cancels rAF cleanly on unmount", () => {
    const rafCallbacks = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    const rafSpy = vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      const id = nextId++;
      rafCallbacks.set(id, cb);
      return id;
    });
    const cancelSpy = vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation((id) => {
      rafCallbacks.delete(id);
    });

    try {
      const onStep = vi.fn();
      const { getByTestId, unmount } = render(
        createElement(CarouselHarness, { itemCount: 4, onStep }),
      );
      const stage = getByTestId("stage");

      // Trigger settle animation via button
      fireEvent.click(getByTestId("step-next"));
      expect(onStep).toHaveBeenCalledWith(1);
      expect(rafCallbacks.size).toBe(1);
      const firstId = [...rafCallbacks.keys()][0]!;

      // Run one rAF frame mid-flight
      act(() => {
        const cb = rafCallbacks.get(firstId);
        rafCallbacks.delete(firstId);
        cb?.(performance.now() + 16);
      });
      expect(rafCallbacks.size).toBe(1);
      const midId = [...rafCallbacks.keys()][0]!;

      // Interrupt mid-flight with pointerdown
      pointer(stage, "pointerdown", 200);
      expect(cancelSpy).toHaveBeenCalledWith(midId);
      expect(rafCallbacks.size).toBe(0);

      // Release without drag -> restarts settle rAF
      pointer(stage, "pointerup", 200);
      expect(rafCallbacks.size).toBe(1);
      const finalId = [...rafCallbacks.keys()][0]!;

      // Unmount while rAF is pending -> must cancel without leaking
      unmount();
      expect(cancelSpy).toHaveBeenCalledWith(finalId);
      expect(rafCallbacks.size).toBe(0);
    } finally {
      rafSpy.mockRestore();
      cancelSpy.mockRestore();
    }
  });

  it("respects html[data-motion=reduce] by stepping instantly without scheduling rAF", () => {
    document.documentElement.dataset["motion"] = "reduce";
    const rafSpy = vi.spyOn(globalThis, "requestAnimationFrame");
    try {
      const onStep = vi.fn();
      const { getByTestId } = render(createElement(CarouselHarness, { itemCount: 3, onStep }));
      const stage = getByTestId("stage");

      fireEvent.click(getByTestId("step-next"));
      expect(onStep).toHaveBeenCalledWith(1);
      expect(stage.style.getPropertyValue("--drag-offset")).toBe("0");
      expect(rafSpy).not.toHaveBeenCalled();

      // Pointer drag ignored under reduced motion
      pointer(stage, "pointerdown", 200);
      pointer(stage, "pointermove", 50);
      pointer(stage, "pointerup", 50);
      expect(onStep).toHaveBeenCalledTimes(1);
    } finally {
      rafSpy.mockRestore();
    }
  });
});

describe("Probe 5: Tabletop, editor & CSS invariants", () => {
  it("preserves editor-ribbon.css non-frosted controls and zero backdrop-filter in design-gallery.css", () => {
    const ribbon = readFileSync(
      path.resolve(process.cwd(), "src/components/book/editor-ribbon.css"),
      "utf8",
    );
    const galleryCss = readFileSync(
      path.resolve(process.cwd(), "src/components/book/design-gallery.css"),
      "utf8",
    );
    const stylesCss = readFileSync(path.resolve(process.cwd(), "src/styles.css"), "utf8");
    const materialsCss = readFileSync(
      path.resolve(process.cwd(), "src/components/book/book-materials.css"),
      "utf8",
    );

    expect(ribbon).toContain("--studio-quiet-rail:");
    expect(ribbon).toContain("--studio-quiet-control:");
    expect(ribbon).toContain("--studio-glass-edge:");
    expect(ribbon).toContain("backdrop-filter: none;");
    expect(ribbon).not.toMatch(/backdrop-filter:\s*blur/i);

    expect(galleryCss).not.toMatch(/backdrop-filter/i);

    expect(stylesCss).toMatch(
      /\[data-apple-surface\],\s*\[data-apple-surface\]\s*\*\)\s*\{\s*border-radius:\s*4px\s*!important;/,
    );

    // Tabletop mode hides book-materials depth layers while plain mode retains them
    expect(materialsCss).toMatch(
      /\.studio-ribbon-workspace\[data-presentation="tabletop"\]:not\(\[data-preview-scene="plain"\]\)\s+\.studio-fit-cover\s+:is\(\.studio-book-depth,\s*\.studio-book-3d::before,\s*\.studio-book-3d::after\)/,
    );
    expect(materialsCss).toContain(".studio-book-3d-back[data-material-binding] .studio-book-backboard");
    expect(materialsCss).toContain(".studio-book-3d-back[data-material-binding] .studio-book-pages");
    expect(materialsCss).toContain(".studio-book-3d-back[data-material-binding] .studio-book-hinge");
  });

  it("renders front and back StudioCoverDisplay with mirrored classes and non-interactive aria-hidden depth spans", () => {
    const tpl = getDesignTemplate("cream-gold-wedding")!;
    const front = render(
      createElement(StudioCoverDisplay, {
        cover: {
          style: "linen",
          colour: "template",
          textColour: "template",
          font: "serif",
          placement: "bottom",
          title: "Front",
          subtitle: "",
          date: "",
          dedication: "",
          imageId: null,
        },
        images: {},
        binding: "hardcover",
        palette: tpl.palette,
      }),
    );
    expect(front.container.querySelector(".studio-book-3d")).not.toHaveClass("studio-book-3d-back");
    for (const el of front.container.querySelectorAll(".studio-book-depth")) {
      expect(el).toHaveAttribute("aria-hidden", "true");
      expect(el).toHaveClass("pointer-events-none");
    }
    front.unmount();

    const back = render(
      createElement(StudioCoverDisplay, {
        cover: {
          style: "minimal",
          colour: "template",
          textColour: "template",
          font: "serif",
          placement: "center",
          title: "Back",
          subtitle: "",
          date: "",
          dedication: "",
          imageId: null,
        },
        images: {},
        binding: "hardcover",
        palette: tpl.palette,
        back: true,
      }),
    );
    expect(back.container.querySelector(".studio-book-3d")).toHaveClass("studio-book-3d-back");
    back.unmount();
  });
});
