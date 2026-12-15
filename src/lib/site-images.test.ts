import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { OCCASIONS } from "./occasions";
import { PRODUCT_SLIDE_LABELS, SHOP_CATEGORIES, SHOP_PRODUCTS, getShopProduct } from "./shop";
import { HERO_IMAGE, SITE_IMAGES, type SiteImage } from "./site-images";

const ASSETS = path.resolve(__dirname, "../assets");
const PUBLIC_DIR = path.resolve(__dirname, "../../public");

function widths(img: SiteImage): number[] {
  return (img.srcSet ?? "").split(",").map((p) => Number(/(\d+)w\s*$/.exec(p.trim())?.[1]));
}

describe("site images", () => {
  it("serves the hero at 768 and 1376 wide, declared 1376 by 768", () => {
    expect(widths(HERO_IMAGE)).toEqual([768, 1376]);
    expect(HERO_IMAGE.width).toBe(1376);
    expect(HERO_IMAGE.height).toBe(768);
    expect(HERO_IMAGE.src).toBe(
      HERO_IMAGE.srcSet!.split(",")[0]!
        .trim()
        .replace(/\s+768w$/, ""),
    );
  });

  it.each(Object.entries(SITE_IMAGES))(
    "%s has 480 and 800 wide versions and a 3:2 size",
    (_name, img) => {
      expect(widths(img)).toEqual([480, 800]);
      expect(img.width / img.height).toBeCloseTo(1.5, 1);
      expect(img.position).toMatch(/^\d+% \d+%$/);
    },
  );

  it("has zero memorial assets or keys and serves the exact 6 occasion keys", () => {
    expect("memorial" in SITE_IMAGES).toBe(false);
    expect(OCCASIONS.map((o) => o.id)).toEqual([
      "wedding",
      "baby",
      "birthday",
      "graduation",
      "travel",
      "family",
    ]);
    const siteDir = path.join(ASSETS, "site");
    expect(readdirSync(siteDir).some((f) => f.includes("memorial"))).toBe(false);
  });

  it("gives every occasion its own image, none reused from the covers stack", () => {
    const srcs = OCCASIONS.map((o) => o.image.src);
    expect(new Set(srcs).size).toBe(OCCASIONS.length);
    for (const o of OCCASIONS) {
      expect(widths(o.image), o.id).toEqual([480, 800]);
      expect(o.image.src).not.toContain("covers-stack");
    }
  });

  it("gives calendars and prints-and-boxes their own tiles", () => {
    const cal = SHOP_CATEGORIES.find((c) => c.id === "calendars")!;
    const prints = SHOP_CATEGORIES.find((c) => c.id === "prints")!;
    expect(cal.image).toBe(SITE_IMAGES.calendars);
    expect(prints.image).toBe(SITE_IMAGES["prints-and-boxes"]);
    const others = SHOP_CATEGORIES.filter((c) => c !== cal && c !== prints).map((c) => c.image.src);
    expect(others).not.toContain(cal.image.src);
    expect(others).not.toContain(prints.image.src);
  });

  it("keeps products on real images", () => {
    for (const p of SHOP_PRODUCTS) {
      expect(p.images.length, p.slug).toBeGreaterThan(0);
      for (const i of p.images) expect(i.src, p.slug).toBeTruthy();
    }
  });

  it("gives the 3 format products 3 distinct carousel images in /samples/products/ with zero cross-product reuse", () => {
    expect(PRODUCT_SLIDE_LABELS).toEqual([
      "Closed front view",
      "Open spread",
      "Lying flat & spine",
    ]);
    const formatSlugs = [
      "linen-photo-book",
      "photo-hardcover-book",
      "softcover-photo-book",
    ] as const;
    const allSrcs: string[] = [];
    for (const slug of formatSlugs) {
      const product = getShopProduct(slug);
      expect(product, slug).toBeDefined();
      expect(product!.images).toHaveLength(3);
      expect(product!.cardImage).toBeUndefined();
      expect(product!.cardPosition).toBeUndefined();
      for (const img of product!.images) {
        expect(img.src).toMatch(/^\/samples\/products\/.+\.webp$/);
        expect(img.width).toBe(1200);
        expect(img.height).toBe(900);
        const diskPath = path.join(PUBLIC_DIR, img.src.slice(1));
        expect(existsSync(diskPath), diskPath).toBe(true);
        allSrcs.push(img.src);
      }
    }
    expect(new Set(allSrcs).size).toBe(9);
  });

  it("keeps only WebP in src/assets/site (no JPG masters) and nothing imports the old hero", () => {
    const dir = path.join(ASSETS, "site");
    const files = readdirSync(dir);
    expect(files.length).toBeGreaterThanOrEqual(18);
    for (const f of files) expect(f.endsWith(".webp"), f).toBe(true);
    expect(existsSync(path.join(ASSETS, "hero-photobook.jpg"))).toBe(false);
    for (const f of ["../routes/index.tsx", "./shop.ts", "./occasions.ts"]) {
      expect(readFileSync(path.resolve(__dirname, f), "utf8"), f).not.toMatch(
        /hero-photobook|occasion-[a-z]+\.jpg/,
      );
    }
  });
});
