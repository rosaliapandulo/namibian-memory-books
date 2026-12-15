import { describe, expect, it } from "vitest";
import { OCCASIONS, getOccasion } from "../occasions";
import { getBookTheme, getThemeTemplates } from "./themes";
import { getDesignTemplate, selectCoverDesign } from "./design-templates";
import { migrateStudio, autofillStudio, syncLinenCover } from "./studio";
import { LINEN_COLOURS, normalizeLinenConfig } from "./linen";
import { buildStudioFromProductChoice } from "./product-launch";

describe("occasion to shared editor", () => {
  it("includes all six requested occasions and excludes memorial", () => {
    expect(OCCASIONS.map((o) => o.id)).toEqual([
      "wedding",
      "baby",
      "birthday",
      "graduation",
      "travel",
      "family",
    ]);
    expect(getOccasion("memorial")).toBeUndefined();
  });
  it.each(OCCASIONS)(
    "$id offers multiple selectable covers that retain their occasion",
    (occasion) => {
      const theme = getBookTheme(occasion.id);
      if (!theme) throw new Error("Missing occasion gallery");
      const templates = getThemeTemplates(theme);
      expect(templates.length).toBeGreaterThanOrEqual(2);
      for (const template of templates) {
        const next = selectCoverDesign(
          migrateStudio({ title: "My memories", order: [], layouts: [] }),
          template,
          occasion.id,
          [],
        );
        expect(next.occasionId).toBe(occasion.id);
        expect(next.templateId).toBe(template.id);
        expect(next.front.style).toBe(template.cover.style);
        expect(next.palette).toEqual(template.palette);
        expect(next.pages.length).toBeGreaterThanOrEqual(1);
      }
    },
  );
  it("switching a cover retains edited interior pages, photo crops and text", () => {
    const original = getDesignTemplate("golden-vows");
    const replacement = getDesignTemplate("silver-years");
    if (!original || !replacement) throw new Error("Missing cover fixtures");
    const draft = selectCoverDesign(
      migrateStudio({ title: "Our wedding", order: ["a", "b"], layouts: [2] }),
      original,
      "wedding",
      ["a", "b"],
    );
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
    expect(
      migrateStudio({
        title: next.front.title,
        order: ["a", "b"],
        layouts: [],
        studio: JSON.parse(JSON.stringify(next)),
      }),
    ).toEqual(next);
  });
  it("reselecting the same cover leaves customer edits untouched", () => {
    const template = getDesignTemplate("red-dunes");
    if (!template) throw new Error("Missing cover");
    const draft = selectCoverDesign(
      migrateStudio({ title: "Namib", order: ["a"], layouts: [1] }),
      template,
      "travel",
      ["a"],
    );
    draft.front.colour = "rose";
    expect(selectCoverDesign(draft, template, "travel", ["a"])).toEqual(draft);
  });
});

describe("linen contracts and direct product launch", () => {
  it("exposes exact six linen colours without ordinary blue", () => {
    expect(LINEN_COLOURS).toEqual(["black", "baby-blue", "baby-pink", "white", "cream", "brown"]);
  });

  it("skips front cover image in autofillStudio when linen coverStyle is foil-imprint", () => {
    const base = buildStudioFromProductChoice({
      productSlug: "linen-photo-book",
      size: "square-20",
      linen: {
        colour: "black",
        coverStyle: "foil-imprint",
        foilColour: "gold",
        foilName: "Clara & Lukas",
        foilDate: "14 October 2026",
      },
    });
    expect(base.coverStock).toBe("linen");
    expect(base.finish).toBeUndefined();
    expect(base.front.style).toBe("minimal");
    expect(base.front.imageId).toBeNull();
    expect(base.front.title).toBe("Clara & Lukas");
    expect(base.front.date).toBe("14 October 2026");

    const filled = autofillStudio(base, ["photo-1", "photo-2"]).design;
    expect(filled.front.imageId).toBeNull();
    expect(filled.pages[0]?.slots[0]?.imageId).toBe("photo-1");
  });

  it("builds photo-hardcover, softcover, childrens-picture-book, and occasion products cleanly", () => {
    const hardcover = buildStudioFromProductChoice({
      productSlug: "photo-hardcover-book",
      size: "square-30",
      finish: "gloss",
    });
    expect(hardcover.binding).toBe("hardcover");
    expect(hardcover.coverStock).toBe("hardcover");
    expect(hardcover.finish).toBe("gloss");
    expect(hardcover.sizeId).toBe("square-30");
    expect(hardcover.pages).toHaveLength(20);

    const softcover = buildStudioFromProductChoice({
      productSlug: "softcover-photo-book",
      finish: "matte",
    });
    expect(softcover.binding).toBe("softcover");
    expect(softcover.coverStock).toBe("softcover");
    expect(softcover.finish).toBe("matte");

    const children = buildStudioFromProductChoice({
      productSlug: "childrens-picture-book",
      size: "a5-landscape",
      pages: 16,
    });
    expect(children.kind).toBe("children");
    expect(children.sizeId).toBe("a5-landscape");
    expect(children.pages).toHaveLength(16);

    const travel = buildStudioFromProductChoice({
      productSlug: "travel-photo-book",
      finish: "gloss",
    });
    expect(travel.binding).toBe("softcover");
    expect(travel.occasionId).toBe("travel");
    expect(travel.finish).toBe("gloss");

    const synced = syncLinenCover(
      hardcover,
      normalizeLinenConfig({ colour: "baby-pink", coverStyle: "photo-window" }),
    );
    expect(synced.coverStock).toBe("linen");
    expect(synced.finish).toBeUndefined();
    expect(synced.front.style).toBe("linen");
  });
});
