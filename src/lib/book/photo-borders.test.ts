import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PHOTO_BORDERS, isPhotoBorderId, photoBorderName } from "./photo-borders";

describe("photo borders and shapes", () => {
  it("has unique ids and readable names", () => {
    const ids = PHOTO_BORDERS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of PHOTO_BORDERS) expect(b.name.length, b.id).toBeGreaterThan(3);
    expect(ids.slice(0, 4)).toEqual(["mat", "instant", "line", "soft"]);
    expect(ids).toContain("none");
  });

  it("keeps the original four values working, so older drafts still open", () => {
    for (const id of ["none", "thin", "thick", "rounded"]) expect(isPhotoBorderId(id), id).toBe(true);
    expect(isPhotoBorderId("zigzag")).toBe(false);
    expect(photoBorderName("zigzag")).toBe("No border");
  });

  it("offers at least five shapes besides the white borders", () => {
    expect(PHOTO_BORDERS.filter((b) => b.kind === "shape").length).toBeGreaterThanOrEqual(5);
  });

  it("has a style rule for every border and shape the renderers can add", () => {
    const css = readFileSync("src/styles.css", "utf8");
    for (const b of PHOTO_BORDERS.filter((x) => x.id !== "none")) {
      expect(new RegExp(`\\.studio-item-border-${b.id}(\\s|\\{|,|::)`).test(css), b.id).toBe(true);
    }
  });
});
