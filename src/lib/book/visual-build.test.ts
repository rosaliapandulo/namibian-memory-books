import { describe, expect, it, beforeEach } from "vitest";
import { autofillStudio, migrateStudio, newCoverItem, newStudioPage, studioPhotoLocations, studioUsedImageIds } from "./studio";
import { moveItem } from "./local-draft";
import { addPreviewCartItem, placePreviewOrder, readPreviewCart, readPreviewOrders, removePreviewItem, setPreviewQuantity } from "@/lib/dev-auth";
import { isTrimId, trimAspect } from "./trims";
import { SHOP_PRODUCTS, POPULAR_BOOKS, getShopProduct } from "@/lib/shop";
import { COVERS, SIZES } from "@/lib/catalog";
import { STUDIO_ORDER_SIZES } from "./cloud-save";

const blankBook = () => ({ ...migrateStudio({ title: "", order: [], layouts: [] }), pages: [newStudioPage("full-caption"), newStudioPage("two-rows")] });

describe("Autofill and used photos", () => {
  it("fills the front cover first, then empty page slots in strip order", () => {
    const r = autofillStudio(blankBook(), ["a", "b", "c", "d"]);
    expect(r.design.front.imageId).toBe("a");
    expect(r.design.pages.flatMap((p) => p.slots.map((s) => s.imageId))).toEqual(["b", "c", "d"]);
    expect(r).toMatchObject({ placed: 4, added: 0 });
  });
  it("never moves placed photos, and adds pages until every photo has a place", () => {
    const start = autofillStudio(blankBook(), ["a"]).design;
    const ids = ["a", ...Array.from({ length: 12 }, (_, i) => `p${i}`)];
    const r = autofillStudio(start, ids);
    expect(r.design.front.imageId).toBe("a");
    expect(r.placed).toBe(12);
    expect(r.added).toBeGreaterThan(0);
    expect([...studioUsedImageIds(r.design)].sort()).toEqual([...ids].sort());
    expect(r.design.pages.length).toBe(2 + r.added);
  });
  it("says nothing changed when every photo is already in the book", () => {
    const full = autofillStudio(blankBook(), ["a", "b"]).design;
    expect(autofillStudio(full, ["a", "b"])).toMatchObject({ placed: 0, added: 0 });
  });
  it("counts photos on covers, cover elements and pages as used", () => {
    const d = autofillStudio(blankBook(), ["a", "b"]).design;
    d.back = { ...d.back, items: [{ id: "x", kind: "photo", imageId: "z", x: 0, y: 0, w: 10, h: 10, rotation: 0 }] } as typeof d.back;
    expect([...studioUsedImageIds(d)].sort()).toEqual(["a", "b", "z"]);
  });
  it("lists visible photo destinations in reading order, once per place", () => {
    const book = blankBook();
    const photo = () => newCoverItem("photo", { imageId: "album" });
    book.front = { ...book.front, style: "minimal", imageId: "covered", items: [photo(), photo()] };
    const [left, right] = book.pages;
    left!.slots[0]!.imageId = "album";
    left!.items = [photo()];
    left!.spread = { items: [photo(), photo()] };
    right!.slots[0] = { ...right!.slots[0]!, hidden: true, imageId: "hidden" };
    book.back = { ...book.back, style: "editorial", imageId: "album" };
    const uses = studioPhotoLocations(book);
    expect([...uses.keys()]).toEqual(["album"]);
    expect(uses.get("album")).toEqual([
      { section: "front", label: "Front cover" },
      { section: "pages", label: "Page 1", pageId: left!.id },
      { section: "pages", label: "Pages 1–2", pageId: left!.id },
      { section: "back", label: "Back cover" },
    ]);
  });
});

describe("Reorganize pages", () => {
  it("moves a picked-up page to the tapped position and keeps every page", () => {
    expect(moveItem(["p1", "p2", "p3", "p4"], 0, 2)).toEqual(["p2", "p3", "p1", "p4"]);
    expect(moveItem(["p1", "p2", "p3", "p4"], 3, 0)).toEqual(["p4", "p1", "p2", "p3"]);
  });
});

describe("Shop catalogue", () => {
  it("only uses sizes and covers the editor, cart and order code understand", () => {
    for (const p of SHOP_PRODUCTS) expect(COVERS.map((c) => c.id)).toContain(p.cover);
    expect(POPULAR_BOOKS.length).toBeGreaterThan(0);
    expect(getShopProduct("photo-hardcover-book")?.cover).toBe("hardcover");
    expect(getShopProduct("nope")).toBeUndefined();
  });
  it("only lets sizes with a page shape (a trim) be ordered from the editor", () => {
    expect(STUDIO_ORDER_SIZES.every((id) => SIZES.find((s) => s.id === id)?.aspect === trimAspect(id))).toBe(true);
    expect(STUDIO_ORDER_SIZES.every((id) => isTrimId(id))).toBe(true);
    expect(STUDIO_ORDER_SIZES).not.toContain("landscape-a4");
  });
  it("has a children's book product that offers only the shapes that carry one", () => {
    const p = getShopProduct("childrens-picture-book")!;
    expect(p.kind).toBe("children");
    expect(p.specs.find((x) => x.label === "Pages")!.value).toBe("12, 16, 24 or 32 pages");
    expect(getShopProduct("photo-hardcover-book")!.specs.find((x) => x.label === "Pages")!.value).toBe("20 to 100 in steps of 10 pages");
  });
});

describe("Preview mode (sign-in off) cart and orders", () => {
  beforeEach(() => localStorage.clear());
  it("keeps quantity and finish, edits and removes lines", () => {
    addPreviewCartItem({ title: "Our trip", size: "square-20", cover: "hardcover", pages: 20, quantity: 3, finish: "matte" });
    const [line] = readPreviewCart();
    expect(line).toMatchObject({ quantity: 3, projects: { title: "Our trip", design: { finish: "matte" } } });
    setPreviewQuantity(line!.id, 5);
    expect(readPreviewCart()[0]?.quantity).toBe(5);
    removePreviewItem(line!.id);
    expect(readPreviewCart()).toEqual([]);
  });
  it("places an order shaped like a real one and empties the cart", () => {
    addPreviewCartItem({ title: "Wedding", size: "square-30", cover: "linen", pages: 30 });
    const r = placePreviewOrder({ deliveryMethod: "courier", recipientName: "Test", phone: "0811234567", subtotalCents: 100, deliveryCents: 20, totalCents: 120, lines: [{ title: "Wedding", size: "square-30", cover: "linen", pages: 30, quantity: 1, lineTotalCents: 100 }] });
    expect(r.orderNumber).toMatch(/^PREVIEW-/);
    expect(readPreviewOrders()[0]).toMatchObject({ order_number: r.orderNumber, status: "awaiting_payment", payment_status: "pending", total_cents: 120 });
    expect(readPreviewCart()).toEqual([]);
  });
});

describe("Starter pages", () => {
  it("a new themed book starts at the minimum printable page count with mixed layouts", async () => {
    const { selectCoverDesign, DESIGN_TEMPLATES } = await import("./design-templates");
    const t = DESIGN_TEMPLATES[0]!;
    const d = selectCoverDesign(migrateStudio({ title: "", order: [], layouts: [] }), t, "travel", []);
    expect(d.pages.length).toBe(20);
    expect(new Set(d.pages.map((p) => p.layoutId)).size).toBeGreaterThan(2);
  });
  it("keeps every photo and never shrinks a longer book", async () => {
    const { padStudioPages } = await import("./studio");
    const pages = Array.from({ length: 24 }, () => newStudioPage("full", ["x"]));
    expect(padStudioPages(pages)).toHaveLength(24);
    expect(padStudioPages([], 20).length).toBe(20);
  });
});

describe("Blank printed pages warning", () => {
  it("explains when a short book prints with blank pages, and is silent when it does not", async () => {
    const { blankPagesNote } = await import("./cloud-save");
    expect(blankPagesNote(6)).toEqual({ printed: 20, blank: 14, text: "You designed 6 pages; it prints as 20 (14 blank pages at the end)." });
    expect(blankPagesNote(23)?.printed).toBe(30);
    expect(blankPagesNote(20)).toBeNull();
    expect(blankPagesNote(120)).toBeNull();
  });
});

describe("Printed page count (shared by editor, cart and order pricing)", () => {
  it("rounds up to the next allowed step and rejects books that are too long", async () => {
    const { printedPagesFor } = await import("@/lib/catalog");
    expect([0, 6, 20, 21, 30, 99, 100].map((n) => printedPagesFor(n))).toEqual([20, 20, 20, 30, 30, 100, 100]);
    expect(printedPagesFor(101)).toBeNull();
  });
});

describe("Upload retry", () => {
  it("retries a failing step and succeeds, or gives up after the last attempt", async () => {
    const { withRetry } = await import("./cloud-save");
    let calls = 0;
    const retries: number[] = [];
    await expect(withRetry(async () => { calls++; if (calls < 3) throw new Error("drop"); return "ok"; }, 3, (a) => retries.push(a), 0)).resolves.toBe("ok");
    expect(retries).toEqual([2, 3]);
    await expect(withRetry(async () => { throw new Error("down"); }, 2, undefined, 0)).rejects.toThrow("down");
  });
});

describe("Small safety fixes", () => {
  it("only redirects to same-site paths after sign-in", async () => {
    const { safeRedirect } = await import("@/lib/auth");
    expect(safeRedirect("/cart")).toBe("/cart");
    expect(safeRedirect("//evil.com")).toBe("/books");
    expect(safeRedirect("/\\evil.com")).toBe("/books");
    expect(safeRedirect("https://evil.com")).toBe("/books");
  });
  it("asks for more pixels on bigger pages", async () => {
    const { isLowRes, lowResThresholdPx } = await import("@/lib/photos");
    expect(lowResThresholdPx(30)).toBe(1770);
    expect(isLowRes({ width: 1500, height: 1500 }, 20)).toBe(false);
    expect(isLowRes({ width: 1500, height: 1500 }, 30)).toBe(true);
  });
});
