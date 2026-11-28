import { describe, expect, it } from "vitest";
import { DESIGN_CATEGORIES, DESIGN_TEMPLATES, applyDesignTemplate, getDesignTemplate } from "./design-templates";
import { migrateStudio } from "./studio";

const draft = () => ({ ...migrateStudio({ title: "Our trip", order: ["a", "b", "c", "d", "e"], layouts: [1, 2, 2] }) });
const ids = (d: ReturnType<typeof draft>) => d.pages.flatMap((p) => p.slots.map((s) => s.imageId)).filter(Boolean);

describe("Design gallery templates", () => {
  it("offers at least 12 distinct designs covering all 8 categories", () => {
    expect(DESIGN_TEMPLATES.length).toBeGreaterThanOrEqual(12);
    // Photo-cover designs share a cover colour, so distinctness is judged on the whole palette.
    // Templates with stored pages are variants of an existing design and share its palette on purpose.
    const plain = DESIGN_TEMPLATES.filter((t) => !t.interior);
    expect(new Set(plain.map((t) => JSON.stringify(t.palette))).size).toBe(plain.length);
    for (const c of DESIGN_CATEGORIES) expect(DESIGN_TEMPLATES.some((t) => t.category === c)).toBe(true);
  });
  it("applying a design saves its id and keeps the title and every photo", () => {
    const next = applyDesignTemplate(draft(), getDesignTemplate("red-dunes")!, ["a", "b", "c", "d", "e"]);
    expect(next.templateId).toBe("red-dunes");
    expect(next.front.title).toBe("Our trip");
    expect(next.front.colour).toBe("template");
    expect(ids(next)).toEqual(["a", "b", "c", "d", "e"]);
  });
  it("switching designs keeps photos and title", () => {
    const one = applyDesignTemplate(draft(), getDesignTemplate("golden-vows")!, ["a", "b", "c", "d", "e"]);
    const two = applyDesignTemplate(one, getDesignTemplate("confetti-pop")!, ["a", "b", "c", "d", "e"]);
    expect(two.templateId).toBe("confetti-pop");
    expect(two.front.title).toBe("Our trip");
    expect(ids(two).sort()).toEqual(["a", "b", "c", "d", "e"]);
  });
});
