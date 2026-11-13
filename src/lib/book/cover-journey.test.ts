import { describe, expect, it } from "vitest";
import { OCCASIONS } from "../occasions";
import { getBookTheme, getThemeTemplates } from "./themes";
import { getDesignTemplate, selectCoverDesign } from "./design-templates";
import { migrateStudio } from "./studio";

describe("occasion to shared editor", () => {
  it("includes all seven requested occasions", () => {
    expect(OCCASIONS.map((o) => o.id)).toEqual(["wedding", "birthday", "graduation", "baby", "travel", "family", "memorial"]);
  });
  it.each(OCCASIONS)("$id offers multiple selectable covers that retain their occasion", (occasion) => {
    const theme = getBookTheme(occasion.id);
    if (!theme) throw new Error("Missing occasion gallery");
    const templates = getThemeTemplates(theme);
    expect(templates.length).toBeGreaterThanOrEqual(2);
    for (const template of templates) {
      const next = selectCoverDesign(migrateStudio({ title: "My memories", order: [], layouts: [] }), template, occasion.id, []);
      expect(next.occasionId).toBe(occasion.id);
      expect(next.templateId).toBe(template.id);
      expect(next.front.style).toBe(template.cover.style);
      expect(next.palette).toEqual(template.palette);
      expect(next.pages.length).toBeGreaterThanOrEqual(1);
    }
  });
  it("switching a cover retains edited interior pages, photo crops and text", () => {
    const original = getDesignTemplate("golden-vows");
    const replacement = getDesignTemplate("silver-years");
    if (!original || !replacement) throw new Error("Missing cover fixtures");
    const draft = selectCoverDesign(migrateStudio({ title: "Our wedding", order: ["a", "b"], layouts: [2] }), original, "wedding", ["a", "b"]);
    const page = draft.pages[0];
    if (!page) throw new Error("Missing page");
    page.text = "Our first dance";
    page.background = "sage";
    page.textStyle = { font: "script", size: "large", colour: "rose", align: "right" };
    draft.front.subtitle = "Anna and Tom";
    draft.front.crop = { x: 20, y: 70, zoom: 1.5 };
    const next = selectCoverDesign(draft, replacement, "wedding", ["a", "b"]);
    expect(next.pages).toEqual(draft.pages);
    expect(next.front.title).toBe("Our wedding");
    expect(next.front.subtitle).toBe("Anna and Tom");
    expect(next.front.crop).toEqual({ x: 20, y: 70, zoom: 1.5 });
    expect(next.front.imageId).toBe("a");
    expect(migrateStudio({ title: next.front.title, order: ["a", "b"], layouts: [], studio: JSON.parse(JSON.stringify(next)) })).toEqual(next);
  });
  it("reselecting the same cover leaves customer edits untouched", () => {
    const template = getDesignTemplate("red-dunes");
    if (!template) throw new Error("Missing cover");
    const draft = selectCoverDesign(migrateStudio({ title: "Namib", order: ["a"], layouts: [1] }), template, "travel", ["a"]);
    draft.front.colour = "rose";
    expect(selectCoverDesign(draft, template, "travel", ["a"])).toEqual(draft);
  });
});