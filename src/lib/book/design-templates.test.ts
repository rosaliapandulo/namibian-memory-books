import { describe, expect, it } from "vitest";
import {
  DESIGN_CATEGORIES,
  DESIGN_TEMPLATES,
  applyDesignTemplate,
  getDesignTemplate,
  selectCoverDesign,
} from "./design-templates";
import { PLACEHOLDER_WORDS } from "./placeholder-words";
import { migrateStudio } from "./studio";

const draft = () => ({
  ...migrateStudio({ title: "Our trip", order: ["a", "b", "c", "d", "e"], layouts: [1, 2, 2] }),
});
const empty = () => migrateStudio({ title: "Our trip", order: [], layouts: [] });
const ids = (d: ReturnType<typeof draft>) =>
  d.pages.flatMap((p) => p.slots.map((s) => s.imageId)).filter(Boolean);

describe("Design gallery templates", () => {
  it("offers the 16 designs, each with its own colours (stored-page designs share a colour family on purpose), in all 7 categories", () => {
    expect(DESIGN_TEMPLATES).toHaveLength(16);
    const plain = DESIGN_TEMPLATES.filter((t) => !t.interior);
    expect(new Set(plain.map((t) => JSON.stringify(t.palette))).size).toBe(plain.length);
    for (const c of DESIGN_CATEGORIES)
      expect(DESIGN_TEMPLATES.some((t) => t.category === c)).toBe(true);
    expect(DESIGN_CATEGORIES).toHaveLength(7);
    expect(DESIGN_CATEGORIES.join("|")).not.toMatch(/memorial/i);
    expect(DESIGN_TEMPLATES.some((t) => /memorial/i.test(t.id) || /memorial/i.test(t.name))).toBe(
      false,
    );
  });
  it("applying a design saves its id and keeps the title and every photo", () => {
    const next = applyDesignTemplate(draft(), getDesignTemplate("dune-red-travel")!, [
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
    expect(next.templateId).toBe("dune-red-travel");
    expect(next.front.title).toBe("Our trip");
    expect(next.front.colour).toBe("template");
    expect(ids(next)).toEqual(["a", "b", "c", "d", "e"]);
  });
  it("switching designs keeps photos and title", () => {
    const one = applyDesignTemplate(draft(), getDesignTemplate("cream-gold-wedding")!, [
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
    const two = applyDesignTemplate(one, getDesignTemplate("orange-cream-birthday")!, [
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
    expect(two.templateId).toBe("orange-cream-birthday");
    expect(two.front.title).toBe("Our trip");
    expect(ids(two).sort()).toEqual(["a", "b", "c", "d", "e"]);
  });
});

describe("placeholder words on apply (templates built from layouts)", () => {
  it("gives a page that has a caption place and no words a short generic caption, once the book has photos", () => {
    const next = applyDesignTemplate(draft(), getDesignTemplate("cream-gold-wedding")!, [
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
    const withPhotos = next.pages.filter((p) => p.slots.some((s) => s.imageId));
    expect(withPhotos.length).toBeGreaterThan(0);
    const captioned = withPhotos.filter((p) => ["framed", "full-caption"].includes(p.layoutId));
    expect(captioned.length).toBeGreaterThan(0);
    for (const p of captioned) expect(p.text).toBe(PLACEHOLDER_WORDS.caption);
    // Layouts with no caption place stay without words.
    for (const p of withPhotos.filter((p) =>
      ["full", "two-columns", "feature-left"].includes(p.layoutId),
    ))
      expect(p.text).toBe("");
  });
  it("never replaces words the customer wrote", () => {
    const d = draft();
    d.pages[0]!.text = "Our first morning";
    const next = applyDesignTemplate(d, getDesignTemplate("pale-pink-baby")!, [
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
    expect(next.pages[0]!.text).toBe("Our first morning");
  });
  it("adds no words when the book has no photos yet", () => {
    const next = applyDesignTemplate(empty(), getDesignTemplate("cream-gold-wedding")!, []);
    expect(next.pages.every((p) => p.text === "")).toBe(true);
  });
  it("never uses the sample captions of the gallery card", () => {
    const t = getDesignTemplate("orange-cream-birthday")!;
    const next = applyDesignTemplate(draft(), t, ["a", "b", "c", "d", "e"]);
    for (const p of next.pages) for (const c of t.captions) expect(p.text).not.toBe(c);
  });
});

describe("a new book from a template", () => {
  it("shows the plain cover title instead of the template name", () => {
    const t = getDesignTemplate("cream-gold-wedding")!;
    const next = selectCoverDesign(
      migrateStudio({ title: t.name, order: [], layouts: [] }),
      t,
      "wedding",
      [],
    );
    expect(next.front.title).toBe("Our wedding");
    expect(next.front.subtitle).toBe("Our wedding day");
  });
  it("keeps a title the customer typed", () => {
    const t = getDesignTemplate("cream-gold-wedding")!;
    const next = selectCoverDesign(
      migrateStudio({ title: "Anna and Tom", order: [], layouts: [] }),
      t,
      "wedding",
      [],
    );
    expect(next.front.title).toBe("Anna and Tom");
  });
});
