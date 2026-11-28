import { describe, expect, it } from "vitest";
import { EMPTY_PRICE_SETTINGS, PRICE_ROWS, cartPricing, lineUnitCents, priceRowId, type PriceSettings } from "./pricing-model";
import { fromDraft, toDraft, validateDraft } from "@/lib/admin/price-draft";
import { bookPriceLabel, startingPriceLabel, testPriceSettings } from "./price-display";
import { migratePriceSettings } from "./price-store";

const covers = { softcover: { surchargeCents: 0 }, hardcover: { surchargeCents: 18000 } };
const delivery = { courier: 12000, collect: 0 };

describe("price rows for the page shapes", () => {
  it("has one row per size and kind: photo rows keep the size id, a children's row on a photo size is <id>:children", () => {
    expect(PRICE_ROWS.map((r) => r.id)).toEqual([
      "square-20", "square-20:children", "landscape-a4", "portrait-a4", "square-30", "square-30:children", "square-15", "a5-portrait", "a5-landscape",
    ]);
    expect(priceRowId("square-20")).toBe("square-20");
    expect(priceRowId("square-20", "children")).toBe("square-20:children");
    expect(priceRowId("a5-landscape", "children")).toBe("a5-landscape");
    expect(priceRowId("a5-landscape")).toBe("a5-landscape");
    expect(priceRowId("landscape-a4")).toBe("landscape-a4");
  });
  it("labels and sizes each row by the pages its base price covers", () => {
    const row = (id: string) => PRICE_ROWS.find((r) => r.id === id)!;
    expect([row("square-20").minPages, row("square-20:children").minPages, row("a5-portrait").minPages]).toEqual([20, 12, 12]);
    expect(row("square-20:children").label).toBe("Classic Square, children's book");
    expect(row("a5-portrait").label).toBe("A5 Portrait, children's book");
    expect(row("square-30").label).toBe("Grand Square");
  });
});

describe("prices of new sizes", () => {
  const set = (sizes: PriceSettings["sizes"]): PriceSettings => ({ ...EMPTY_PRICE_SETTINGS, sizes, covers, delivery });
  it("shows no price for a size the admin has not priced (a quote)", () => {
    const s = set({ "square-20": { baseCents: 45000, extraPer10PagesCents: 6000 } });
    expect(lineUnitCents(s, { size: "a5-portrait", cover: "softcover", pages: 12 })).toBeNull();
    expect(lineUnitCents(s, { size: "square-20", cover: "softcover", pages: 12, kind: "children" })).toBeNull();
    expect(bookPriceLabel(s, { size: "square-15", cover: "softcover", pages: 12 })).toBeNull();
    expect(cartPricing(s, [{ size: "a5-landscape", cover: "softcover", pages: 16, quantity: 1 }], "collect").complete).toBe(false);
  });
  it("prices a children's book from the base at 12 pages plus the extra in proportion to the pages above 12", () => {
    const s = set({ "a5-portrait": { baseCents: 20000, extraPer10PagesCents: 5000 } });
    const at = (pages: number) => lineUnitCents(s, { size: "a5-portrait", cover: "softcover", pages });
    expect([12, 16, 24, 32].map(at)).toEqual([20000, 22000, 26000, 30000]);
    expect(lineUnitCents(s, { size: "a5-portrait", cover: "hardcover", pages: 12 })).toBe(38000);
  });
  it("uses a separate row for a children's book on a photo size", () => {
    const s = set({ "square-20": { baseCents: 45000, extraPer10PagesCents: 6000 }, "square-20:children": { baseCents: 30000, extraPer10PagesCents: 4000 } });
    expect(lineUnitCents(s, { size: "square-20", cover: "softcover", pages: 20 })).toBe(45000);
    expect(lineUnitCents(s, { size: "square-20", cover: "softcover", pages: 12, kind: "children" })).toBe(30000);
    expect(lineUnitCents(s, { size: "square-20", cover: "softcover", pages: 32, kind: "children" })).toBe(38000);
    // a cart line with no kind is read from its page count by the caller; the default for this size is a photo book
    expect(lineUnitCents(s, { size: "square-20", cover: "softcover", pages: 40 })).toBe(45000 + 2 * 6000);
  });
  it("still prices the older photo books exactly as before", () => {
    const s = set({ "square-30": { baseCents: 89000, extraPer10PagesCents: 12000 } });
    expect(lineUnitCents(s, { size: "square-30", cover: "hardcover", pages: 20 })).toBe(89000 + 18000);
    expect(lineUnitCents(s, { size: "square-30", cover: "hardcover", pages: 100 })).toBe(89000 + 8 * 12000 + 18000);
  });
  it("adds up a cart that mixes a photo book and a children's book", () => {
    const s = set({ "square-20": { baseCents: 45000, extraPer10PagesCents: 6000 }, "a5-landscape": { baseCents: 20000 } });
    const p = cartPricing(s, [
      { size: "square-20", cover: "softcover", pages: 20, quantity: 1 },
      { size: "a5-landscape", cover: "softcover", pages: 24, quantity: 2, kind: "children" },
    ], "courier");
    expect(p.complete).toBe(true);
    expect(p.subtotalCents).toBe(45000 + 2 * 20000);
    expect(p.totalCents).toBe(45000 + 40000 + 12000);
  });
});

describe("the admin's price form and the shop's old prices", () => {
  it("shows an empty row for every new size and kind", () => {
    const d = toDraft(EMPTY_PRICE_SETTINGS);
    for (const id of ["square-15", "a5-portrait", "a5-landscape", "square-20:children", "square-30:children"]) expect(d.sizes[id]).toEqual({ base: "", extra: "" });
  });
  it("saves a price typed for a new size, and leaves empty rows out", () => {
    const d = toDraft(EMPTY_PRICE_SETTINGS);
    d.sizes["a5-portrait"] = { base: "199.50", extra: "40" };
    const saved = fromDraft(d, EMPTY_PRICE_SETTINGS);
    expect(saved.sizes).toEqual({ "a5-portrait": { baseCents: 19950, extraPer10PagesCents: 4000 } });
    expect(toDraft(saved).sizes["a5-portrait"]).toEqual({ base: "199.50", extra: "40" });
  });
  it("names the row in a warning", () => {
    const d = toDraft(EMPTY_PRICE_SETTINGS);
    d.sizes["square-15"] = { base: "", extra: "30" };
    expect(validateDraft(d).map((c) => c.message)).toContain("Small Square, children's book: the extra per 10 pages does not count until a base price is set.");
  });
  it("loads saved prices that were stored before, and keeps the new row ids", () => {
    const stored = { settings: { sizes: { "square-20": { baseCents: 45000 }, "square-20:children": { baseCents: 30000 }, "a5-landscape": { baseCents: 25000 } }, covers, delivery } };
    expect(migratePriceSettings(stored).sizes).toEqual({ "square-20": { baseCents: 45000 }, "square-20:children": { baseCents: 30000 }, "a5-landscape": { baseCents: 25000 } });
  });
  it("the test prices have no row for a new size, so they show as a quote", () => {
    const t = testPriceSettings();
    expect(Object.keys(t.sizes).sort()).toEqual(["landscape-a4", "portrait-a4", "square-20", "square-30"]);
    expect(startingPriceLabel(t)).toBe("From N$ 450");
  });
});
