import { describe, expect, it } from "vitest";
import {
  addCoverItem, autofillStudio, clampCoverItem, duplicateStudioPage, newCoverItem, newStudioPage, studioUsedImageIds,
  type StudioDesign,
} from "./studio";
import { isSampleImageId, replaceSamplesInOrder, replaceStudioPhoto, stripSampleImages } from "./sample-images";
import { designToTemplate, normalizeStudio, templateToDesign } from "./template-data";
import { pageNumberFor, resolvePageBackground } from "./page-extras";

const design = (): StudioDesign => ({
  version: 1, binding: "hardcover",
  front: { style: "photo", colour: "template", textColour: "template", font: "serif", placement: "bottom", title: "T", subtitle: "S", date: "", dedication: "", imageId: "s1",
    items: [newCoverItem("photo", { imageId: "s2" })] },
  back: { style: "minimal", colour: "template", textColour: "template", font: "serif", placement: "center", title: "", subtitle: "", date: "", dedication: "", imageId: null },
  pages: [
    { ...newStudioPage("full", ["s1"]), text: "" },
    addCoverItem({ ...newStudioPage("two-rows", ["s2", "s3"]), text: "Two", background: "#112233", textRect: { x: 6, y: 88, w: 88, h: 7 } }, newCoverItem("text", { text: "Hi", bleed: true, x: 0, y: 70, w: 100, h: 30, fill: { colour: "ink", opacity: 0.5 }, italic: true, dropCap: true })),
  ],
  pageNumbers: { position: "outside", style: "plain", skipFirst: true, skipFullBleed: true },
  palette: { paper: "oklch(0.97 0.01 80)", ink: "oklch(0.28 0.02 50)", accent: "oklch(0.65 0.14 45)", cover: "oklch(0.22 0.02 50)", coverText: "oklch(0.97 0.01 85)", italic: true },
});

describe("gap: items may bleed (clampCoverItem)", () => {
  it("keeps the 5 to 95 safe area unless the item bleeds", () => {
    expect(clampCoverItem(newCoverItem("text", { x: 0, y: 0, w: 100, h: 100 })).x).toBe(5);
    const bleed = clampCoverItem({ ...newCoverItem("decoration"), bleed: true, x: 0, y: 70, w: 100, h: 30 });
    expect(bleed).toMatchObject({ x: 0, y: 70, w: 100, h: 30 });
  });
});

describe("gap: page numbers", () => {
  it("numbers pages from 1, outside corners, and skips the first and full-bleed pages", () => {
    const d = design();
    expect(pageNumberFor(d, 0)).toBeNull();
    expect(pageNumberFor(d, 1)).toEqual({ label: "2", side: "right" });
    const d2 = { ...d, pages: [d.pages[1]!, d.pages[1]!, newStudioPage("full", ["s1"]), d.pages[1]!] };
    expect(pageNumberFor(d2, 2)).toBeNull();
    expect(pageNumberFor(d2, 3)).toEqual({ label: "4", side: "right" });
    expect(pageNumberFor(d2, 1)?.side).toBe("right");
    expect(pageNumberFor({ ...d2, pageNumbers: undefined }, 3)).toBeNull();
    expect(pageNumberFor({ ...d2, pageNumbers: { position: "outside", style: "dash", skipFirst: false } }, 0)).toEqual({ label: "- 1 -", side: "left" });
  });
});

describe("gap: page background colour", () => {
  it("accepts the five swatches, palette roles and hex or oklch colours, and rejects anything else", () => {
    const palette = { paper: "oklch(0.97 0.01 80)", ink: "oklch(0.28 0.02 50)", accent: "oklch(0.65 0.14 45)", cover: "oklch(0.22 0.02 50)", coverText: "oklch(0.97 0.01 85)", italic: true };
    expect(resolvePageBackground("sage", palette)).toBe("var(--studio-sage)");
    expect(resolvePageBackground("cover", palette)).toBe(palette.cover);
    expect(resolvePageBackground("accent", palette)).toBe(palette.accent);
    expect(resolvePageBackground("#1a1a1a", palette)).toBe("#1a1a1a");
    expect(resolvePageBackground("oklch(0.2 0.01 60)", palette)).toBe("oklch(0.2 0.01 60)");
    expect(resolvePageBackground("url(javascript:alert(1))", palette)).toBeUndefined();
    expect(resolvePageBackground(undefined, palette)).toBeUndefined();
  });
});

describe("gap: duplicate a page", () => {
  it("inserts a copy after the page with new page and item ids", () => {
    const d = design(); const source = d.pages[1]!;
    const next = duplicateStudioPage(d, source.id);
    expect(next.design.pages).toHaveLength(3);
    const copy = next.design.pages[2]!;
    expect(next.id).toBe(copy.id);
    expect(copy.id).not.toBe(source.id);
    expect(copy.items![0]!.id).not.toBe(source.items![0]!.id);
    expect(copy.slots.map((s) => s.imageId)).toEqual(["s2", "s3"]);
    expect(copy.textRect).toEqual(source.textRect);
    expect(duplicateStudioPage(d, "missing").id).toBeNull();
  });
});

describe("gap: sample images never count as customer photos", () => {
  it("recognises sample ids", () => {
    expect(isSampleImageId("s1")).toBe(true);
    expect(isSampleImageId("s15")).toBe(true);
    expect(isSampleImageId(crypto.randomUUID())).toBe(false);
    expect(isSampleImageId("s")).toBe(false);
    expect(isSampleImageId(null)).toBe(false);
  });
  it("studioUsedImageIds ignores them", () => {
    expect([...studioUsedImageIds(design())]).toEqual([]);
  });
  it("replaceStudioPhoto swaps a sample id everywhere (cover, cover items, slots, page items)", () => {
    const d = design();
    d.pages[1] = addCoverItem(d.pages[1]!, newCoverItem("photo", { imageId: "s2" }));
    const next = replaceStudioPhoto(d, "s2", "real-1");
    expect(next.front.items![0]!.imageId).toBe("real-1");
    expect(next.pages[1]!.slots[0]!.imageId).toBe("real-1");
    expect(next.pages[1]!.items!.find((i) => i.kind === "photo")!.imageId).toBe("real-1");
    expect(next.pages[1]!.slots[1]!.imageId).toBe("s3");
    expect(next.front.imageId).toBe("s1");
    // only sample ids can be replaced this way
    expect(replaceStudioPhoto(d, "real-0", "real-1")).toBe(d);
  });
  it("replaceSamplesInOrder fills sample ids slot by slot in order of first appearance and leaves the rest", () => {
    const next = replaceSamplesInOrder(design(), ["a", "b", "c"]);
    expect(next.front.imageId).toBe("a");
    expect(next.pages[0]!.slots[0]!.imageId).toBe("a");
    expect(next.front.items![0]!.imageId).toBe("b");
    expect(next.pages[1]!.slots.map((s) => s.imageId)).toEqual(["b", "c"]);
    const partial = replaceSamplesInOrder(design(), ["a"]);
    expect(partial.pages[1]!.slots.map((s) => s.imageId)).toEqual(["s2", "s3"]);
  });
  it("stripSampleImages empties every sample slot (for print and cloud save)", () => {
    const next = stripSampleImages(design());
    expect(next.front.imageId).toBeNull();
    expect(next.pages[1]!.slots.map((s) => s.imageId)).toEqual([null, null]);
  });
  it("autofill treats sample slots as empty and fills them with the customer's photos", () => {
    const r = autofillStudio(design(), ["p1", "p2", "p3"]);
    expect(r.design.front.imageId).toBe("p1");
    expect(r.design.pages[0]!.slots[0]!.imageId).toBe("p2");
    expect(r.design.pages[1]!.slots[0]!.imageId).toBe("p3");
    expect(r.unplaced).toBe(0);
  });
});

describe("gap: design to template and back", () => {
  const images = { s1: { id: "s1", url: "/a.webp", width: 100, height: 50 }, s2: { id: "s2", url: "/b.webp", width: 100, height: 50 }, s3: { id: "s3", url: "/c.webp", width: 100, height: 50 } };
  it("serialises to plain data with sample ids s1..sN, no page or item ids, and the credit text", () => {
    const real = replaceStudioPhoto(replaceStudioPhoto(design(), "s1", "uuid-b"), "s2", "uuid-a");
    const meta = { id: "t", name: "T", category: "Travel and Namibia" as const, images: { "uuid-b": { ...images.s1, id: "uuid-b" }, "uuid-a": { ...images.s2, id: "uuid-a" }, s3: images.s3 }, credit: "AI-generated" };
    const t = designToTemplate(real, meta);
    expect(t.images.map((i) => i.id)).toEqual(["s1", "s2", "s3"]);
    expect(t.images[0]).toMatchObject({ src: "/a.webp", w: 100, h: 50, credit: "AI-generated" });
    expect(t.front.imageId).toBe("s1");
    expect(JSON.stringify(t)).not.toContain("uuid");
    expect(t.pages[1]).not.toHaveProperty("id");
    expect(t.pages[1]!.items![0]).not.toHaveProperty("id");
    expect(t.pages[1]!.background).toBe("#112233");
    expect(t.pageNumbers).toBeTruthy();
  });
  it("round trips and generates new ids on every load", () => {
    const t = designToTemplate(design(), { id: "t", name: "T", category: "Travel and Namibia", images, credit: "x" });
    const a = templateToDesign(t), b = templateToDesign(t);
    expect(a.pages[1]!.id).not.toBe(b.pages[1]!.id);
    expect(a.pages[1]!.items![0]!.id).not.toBe(b.pages[1]!.items![0]!.id);
    const strip = (d: StudioDesign) => JSON.stringify(designToTemplate(d, { id: "t", name: "T", category: "Travel and Namibia", images, credit: "x" }));
    expect(strip(a)).toBe(JSON.stringify(t));
  });
  it("replaces sample photos by the customer's photos when given", () => {
    const t = designToTemplate(design(), { id: "t", name: "T", category: "Travel and Namibia", images, credit: "x" });
    const d = templateToDesign(t, { photos: ["p1", "p2"] });
    expect(d.front.imageId).toBe("p1");
    expect(d.pages[1]!.slots.map((s) => s.imageId)).toEqual(["p2", "s3"]);
  });
});

describe("gap: normalizeStudio validates imported designs", () => {
  it("repairs unknown layouts, slot counts and clip art", () => {
    const d = design();
    d.pages[0] = { ...d.pages[0]!, layoutId: "no-such-layout" as never };
    d.pages[1] = { ...d.pages[1]!, slots: [d.pages[1]!.slots[0]!], items: [newCoverItem("decoration", { decoration: "no-such-art" as never }), newCoverItem("decoration", { decoration: "line-flourish" })] };
    const { design: fixed, issues } = normalizeStudio(d);
    expect(fixed.pages[0]!.layoutId).toBe("full-caption");
    expect(fixed.pages[1]!.slots).toHaveLength(2);
    expect(fixed.pages[1]!.items).toHaveLength(1);
    expect(issues.length).toBe(3);
  });
});
