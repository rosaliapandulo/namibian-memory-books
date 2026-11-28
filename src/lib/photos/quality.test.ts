import { describe, expect, it } from "vitest";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { effectiveDpi } from "@/lib/print/geometry";
import { pageQualities, qualityAsFullPage, qualityByPhoto, qualityFromDpi, qualityOf, qualityOfPhoto } from "./quality";

const book = (pages: StudioDesign["pages"], sizeId?: "square-30"): StudioDesign => ({ ...migrateStudio({ title: "T", order: [], layouts: [], studio: undefined } as never), pages, ...(sizeId ? { sizeId } : {}) });

describe("photo quality", () => {
  it("uses the contract numbers: sharp from 150, soft from 100, too small below", () => {
    expect(qualityFromDpi(150).level).toBe("good");
    expect(qualityFromDpi(149.4).level).toBe("soft");
    expect(qualityFromDpi(100).level).toBe("soft");
    expect(qualityFromDpi(99.9).level).toBe("poor");
    expect(qualityFromDpi(98.6)).toMatchObject({ dpi: 99, label: "Too small" });
    expect(qualityFromDpi(120).explain).toBe("This photo is small for this size and may print soft.");
  });
  it("is the same dpi the print contract computes", () => {
    const d = book([newStudioPage("full", ["a"])]);
    const sizes = { a: { width: 1200, height: 1200 } };
    expect(qualityOfPhoto(d, "a", sizes)!.dpi).toBe(Math.round(effectiveDpi(sizes.a, { w: 206, h: 206 })));
    expect(qualityOfPhoto(d, "a", sizes)!.level).toBe("soft");
  });
  it("returns null until the photo's size is known", () => {
    expect(qualityOfPhoto(book([newStudioPage("full", ["a"])]), "a", {})).toBeNull();
    expect(qualityAsFullPage(undefined, "square-20")).toBeNull();
  });
  it("judges an unplaced photo as a full page of the chosen book size", () => {
    expect(qualityAsFullPage({ width: 1200, height: 800 }, "square-20")!.level).toBe("poor");
    expect(qualityAsFullPage({ width: 2400, height: 1800 }, "square-20")!.level).toBe("good");
    expect(qualityAsFullPage({ width: 2400, height: 1800 }, "square-30")!.level).toBe("soft");
  });
  it("judges a photo against the real page of each new trim, bleed included", () => {
    const level = (w: number, h: number, id: string) => qualityAsFullPage({ width: w, height: h }, id)!;
    // 1200 x 800 px: the short side decides on a page that is taller than wide
    expect([level(1200, 800, "a5-landscape").dpi, level(1200, 800, "a5-landscape").level]).toEqual([132, "soft"]);
    expect([level(1200, 800, "a5-portrait").dpi, level(1200, 800, "a5-portrait").level]).toEqual([94, "poor"]);
    expect([level(1200, 800, "square-15").dpi, level(1200, 800, "square-15").level]).toEqual([130, "soft"]);
    expect([level(2400, 1800, "a5-landscape").dpi, level(2400, 1800, "a5-portrait").dpi, level(2400, 1800, "square-15").dpi]).toEqual([282, 212, 293]);
  });
  it("takes the worst place a photo is used and reports every page photo", () => {
    const d = book([newStudioPage("full", ["a"]), newStudioPage("full-caption", ["a"])]);
    const sizes = { a: { width: 1200, height: 1200 } };
    expect(qualityByPhoto(d, sizes)["a"]!.level).toBe("soft");
    expect(pageQualities(d, d.pages[1]!, sizes).map((q) => [q.slotIndex, q.quality.level])).toEqual([[0, "good"]]);
    expect(qualityOf({ imageId: "a", needMm: { w: 176, h: 144 }, crop: { x: 50, y: 50, zoom: 3 } }, sizes)!.level).toBe("poor");
  });
});
