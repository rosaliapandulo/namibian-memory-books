import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { PHOTO_BORDERS, PHOTO_BORDER_GROUPS, isPhotoBorderId } from "./photo-borders";
import { migrateStudio, newStudioPage } from "./studio";

const css = readFileSync("src/styles.css", "utf8").replace(/\r\n/g, "\n");
const rules = (id: string) => [...css.matchAll(new RegExp(`\\.studio-item-border-${id}\\s*\\{([^}]*)\\}`, "g"))].map((m) => (m[1] ?? "").replace(/\s+/g, " ").trim());
const hash = (id: string) => createHash("sha1").update(rules(id).join("|")).digest("hex").slice(0, 12);

/** Fingerprints of the CSS that drew each older frame before the four new presets were added. Never change these. */
const LEGACY_CSS: Record<string, string> = {
  thin: "89571bd112aa",
  thick: "66c4534fa6f2",
  polaroid: "88de71ddfb19",
  rounded: "c88d38129d5e",
  circle: "30e89704d009",
  arch: "9c77ea532563",
  diamond: "65263798808a",
  hexagon: "f095e2318b3c",
  heart: "dc9347446387",
};

describe("photo frames: older frames are untouched", () => {
  it.each(Object.entries(LEGACY_CSS))("%s still draws with the same style rules", (id, expected) => {
    expect(hash(id)).toBe(expected);
  });

  it("keeps every older id valid and listed", () => {
    for (const id of ["none", ...Object.keys(LEGACY_CSS)]) {
      expect(isPhotoBorderId(id), id).toBe(true);
      expect(PHOTO_BORDERS.some((b) => b.id === id), id).toBe(true);
    }
  });

  it("opens an older saved design with every older frame id unchanged", () => {
    const ids = ["thin", "thick", "polaroid", "rounded", "circle", "arch", "diamond", "hexagon", "heart"] as const;
    const pages = ids.map((id, i) => ({
      ...newStudioPage("full-caption"), id: `p${i}`, photoBorder: id,
      slots: [{ imageId: null, crop: { x: 50, y: 50, zoom: 1 }, frame: { x: 5, y: 5, w: 40, h: 40, rotation: 0, border: id } }],
    }));
    const base = migrateStudio({ title: "Old", order: [], layouts: [] });
    const saved = JSON.parse(JSON.stringify({ ...base, pages })) as typeof base;
    const out = migrateStudio({ title: "Old", order: [], layouts: [], studio: saved });
    expect(out.pages.map((p) => p.photoBorder)).toEqual([...ids]);
    expect(out.pages.map((p) => p.slots[0]?.frame?.border)).toEqual([...ids]);
  });
});

describe("photo frames: the four presets", () => {
  const presets = PHOTO_BORDERS.filter((b) => b.group === "preset");

  it("lists the four presets first, with plain names and a short description", () => {
    expect(PHOTO_BORDERS.slice(0, 4).map((b) => b.id)).toEqual(["mat", "instant", "line", "soft"]);
    expect(presets.map((b) => b.name)).toEqual(["Gallery mat", "Instant print", "Minimal line", "Soft rounded"]);
    for (const b of presets) {
      expect(b.description.length, b.id).toBeGreaterThan(10);
      expect(b.description, b.id).not.toMatch(/—|–/);
    }
  });

  it("puts the older shapes under More shapes", () => {
    expect(PHOTO_BORDER_GROUPS.map((g) => g.id)).toEqual(["preset", "classic", "more"]);
    const more = PHOTO_BORDERS.filter((b) => b.group === "more").map((b) => b.id);
    expect(more).toEqual(expect.arrayContaining(["rounded", "circle", "arch", "diamond", "hexagon", "heart"]));
    expect(PHOTO_BORDERS.filter((b) => b.group === "classic").map((b) => b.id)).toEqual(["none", "thin", "thick", "polaroid"]);
  });

  it("has style rules sized in container units so the frame scales with the photo", () => {
    expect(css).toMatch(/\.studio-item-border-mat, [^{]*\.studio-item-border-soft \{[^}]*container-type: size/);
    expect(css).toMatch(/\.studio-item-border-mat::after[^{]*\{[^}]*6cqmin/);
    expect(css).toMatch(/\.studio-item-border-instant::after[^{]*\{[^}]*border-bottom-width: 16cqmin/);
    expect(css).toMatch(/\.studio-item-border-line::after[^{]*\{[^}]*1\.5cqmin/);
    expect(css).toMatch(/\.studio-item-border-soft > \* \{[^}]*border-radius: 5cqmin/);
  });

  it("uses only colours already checked for contrast, and never fixed pixel widths for the edge", () => {
    const block = css.slice(css.indexOf(".studio-item-border-mat, "), css.indexOf("/* Text, Background and Clipart rail"));
    expect(block).not.toMatch(/#[0-9a-f]{3,6}\b/i);
    expect(block).not.toMatch(/\d(?<!1)px solid/);
  });
});

