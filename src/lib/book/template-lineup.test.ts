import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DESIGN_CATEGORIES,
  DESIGN_TEMPLATES,
  applyDesignTemplate,
  getDesignTemplate,
  getInteriorData,
  hasCustomStyling,
  selectCoverDesign,
  withCoverArt,
  type DesignTemplate,
} from "./design-templates";
import { TEMPLATE_ALIASES, resolveTemplateId } from "./template-aliases";
import { BOOK_THEMES, getThemeTemplates, themeForTemplate } from "./themes";
import { migrateStudio } from "./studio";
import {
  PHOTOS_BY_TEMPLATE,
  SAMPLE_PHOTOS,
  photoUrl,
  previewUrlFor,
  thumbUrl,
} from "./sample-photos";
import { samplePhotoKeys } from "@/components/site/StudioTemplatePreview";
import { sampleCardPages } from "@/components/site/sample-design";
import { templateToDesign } from "./template-data";

const LINEUP = [
  "cream-gold-wedding",
  "soft-rose-anniversary",
  "pale-pink-baby",
  "childrens-story-book",
  "orange-cream-birthday",
  "navy-gold-graduation",
  "school-yearbook",
  "cream-green-family",
  "family-cookbook",
  "dune-red-travel",
  "coast-travel",
  "bush-green-travel",
  "travel-magazine",
  "yellow-black-friends",
  "charcoal-album",
  "portrait-gallery",
];
const OLD_IDS = [
  "cover-sossusvlei",
  "cover-deadvlei",
  "cover-etosha",
  "cover-fish-river",
  "cover-skeleton-coast",
  "cover-swakopmund",
  "cover-spitzkoppe",
  "cover-kolmanskop",
  "cover-damaraland",
  "cover-zambezi",
  "quiet-ivory",
  "white-memorial",
  "charcoal-gallery",
  "sunday-table",
  "golden-vows",
  "silver-years",
  "little-steps",
  "red-dunes",
  "skeleton-coast",
  "confetti-pop",
  "honour-roll",
  "electric-kalahari",
  "ocean-block",
  "photo-deadvlei",
  "photo-dune-walk",
  "photo-etosha",
  "photo-golden-hour",
  "photo-tiny-beginnings",
  "photo-big-day",
  "namibia-sample-magazine",
  "magazine-coast",
  "gallery-portraits",
];
const root = process.cwd();
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const copy = (t: DesignTemplate) => [
  t.name,
  t.description,
  t.cover.subtitle,
  t.backTitle,
  t.coverTitle,
  ...t.captions,
];

describe("the 16 templates", () => {
  it("are exactly the approved line-up, in category order", () => {
    expect(DESIGN_TEMPLATES.map((t) => t.id)).toEqual(LINEUP);
    const order = DESIGN_TEMPLATES.map((t) => DESIGN_CATEGORIES.indexOf(t.category));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(DESIGN_CATEGORIES.join("|")).not.toMatch(/Minimalist|Modern|memorial/i);
  });
  it("have plain names: unique, sentence case, five words at most, no brand words", () => {
    expect(new Set(DESIGN_TEMPLATES.map((t) => t.name)).size).toBe(16);
    for (const t of DESIGN_TEMPLATES) {
      expect(words(t.name), t.name).toBeLessThanOrEqual(5);
      expect(t.name, t.name).toMatch(/^[A-Z][a-z]/);
      expect(t.name, t.name).not.toMatch(
        /Electric|Pop|Block|Golden|Honour|Quiet|Perfect|Beautiful|Vows|Years|Steps/,
      );
    }
  });
  it("have distinct back titles, none blank, and no slogans", () => {
    const backs = DESIGN_TEMPLATES.map((t) => t.backTitle);
    expect(new Set(backs).size).toBe(16);
    for (const b of backs) {
      expect(b.length).toBeGreaterThan(2);
      expect(b).not.toMatch(
        /forever|make a wish|made with love|until next time|destination|future starts/i,
      );
    }
  });
  it("use plain copy: no em dashes, no exclamation marks, no facts the customer did not give", () => {
    for (const t of DESIGN_TEMPLATES)
      for (const c of copy(t)) {
        expect(c, `${t.id}: ${c}`).not.toMatch(/[—–!]/);
        expect(c, `${t.id}: ${c}`).not.toMatch(
          /Twenty-five|twenty-five|first year together|day we said yes|Sossusvlei|Etosha|Deadvlei|Namib|Zambezi|Windhoek|Swakopmund|Kolmanskop|Spitzkoppe|Skeleton|Walvis|Gran/,
        );
      }
    expect(getDesignTemplate("soft-rose-anniversary")!.cover.subtitle).toBe("Our years together");
  });
  it("have six short sample captions each, the first one being the card caption", () => {
    for (const t of DESIGN_TEMPLATES) {
      expect(t.captions, t.id).toHaveLength(6);
      expect(t.sampleCaption).toBe(t.captions[0]);
      for (const c of t.captions) {
        expect(words(c), `${t.id}: ${c}`).toBeGreaterThanOrEqual(2);
        expect(words(c), `${t.id}: ${c}`).toBeLessThanOrEqual(8);
      }
    }
  });
  it("include the three new designs, built from stored pages with the existing layouts", () => {
    for (const id of ["childrens-story-book", "family-cookbook", "school-yearbook"]) {
      const t = getDesignTemplate(id)!;
      expect(t.interior!.pages.length).toBeGreaterThanOrEqual(20);
    }
    const layouts = (id: string) =>
      new Set(getDesignTemplate(id)!.interior!.pages.map((p) => p.layoutId));
    expect(layouts("school-yearbook").has("yearbook")).toBe(true);
    expect(layouts("childrens-story-book").has("text")).toBe(true);
    expect(layouts("childrens-story-book").has("full")).toBe(true);
    expect(layouts("family-cookbook").has("text")).toBe(true);
  });
});

describe("old template ids", () => {
  it("every one of the 32 old ids still finds a template", () => {
    for (const id of OLD_IDS) expect(getDesignTemplate(id), id).toBeDefined();
    expect(Object.keys(TEMPLATE_ALIASES).sort()).toEqual([...OLD_IDS].sort());
  });
  it("turn into the template that replaced them", () => {
    const to = (id: string) => getDesignTemplate(id)!.id;
    expect(to("golden-vows")).toBe("cream-gold-wedding");
    expect(to("photo-golden-hour")).toBe("cream-gold-wedding");
    expect(to("silver-years")).toBe("soft-rose-anniversary");
    expect(to("little-steps")).toBe("pale-pink-baby");
    expect(to("confetti-pop")).toBe("orange-cream-birthday");
    expect(to("honour-roll")).toBe("navy-gold-graduation");
    expect(to("ocean-block")).toBe("school-yearbook");
    expect(to("sunday-table")).toBe("cream-green-family");
    expect(to("red-dunes")).toBe("dune-red-travel");
    expect(to("skeleton-coast")).toBe("coast-travel");
    expect(to("cover-etosha")).toBe("bush-green-travel");
    expect(to("magazine-coast")).toBe("travel-magazine");
    expect(to("electric-kalahari")).toBe("yellow-black-friends");
    expect(to("quiet-ivory")).toBe("charcoal-album");
    expect(to("white-memorial")).toBe("charcoal-album");
    expect(to("charcoal-gallery")).toBe("charcoal-album");
    expect(to("gallery-portraits")).toBe("portrait-gallery");
    expect(resolveTemplateId("golden-vows")).toBe("cream-gold-wedding");
    expect(resolveTemplateId("cream-gold-wedding")).toBe("cream-gold-wedding");
    expect(resolveTemplateId(undefined)).toBeUndefined();
    expect(getDesignTemplate("not-a-template")).toBeUndefined();
  });
  it("every alias points at a real template, and a destination cover keeps its art", () => {
    for (const [id, alias] of Object.entries(TEMPLATE_ALIASES)) {
      const base = DESIGN_TEMPLATES.find((t) => t.id === alias.to);
      expect(base, id).toBeDefined();
      if (alias.art)
        expect(
          base!.coverArt?.some((a) => a.id === alias.art),
          id,
        ).toBe(true);
      expect(getDesignTemplate(id)!.activeArt).toBe(alias.art);
    }
  });
  it("saved books keep their look and are not treated as changed", () => {
    const t = getDesignTemplate("golden-vows")!;
    const saved = {
      ...applyDesignTemplate(
        migrateStudio({ title: "Anna and Tom", order: ["a"], layouts: [1] }),
        t,
        ["a"],
      ),
      templateId: "golden-vows",
    };
    expect(hasCustomStyling(saved)).toBe(false);
    // Opening the same design again (by its new id) leaves the saved book alone.
    const again = selectCoverDesign(saved, getDesignTemplate("cream-gold-wedding")!, "wedding", [
      "a",
    ]);
    expect(again.templateId).toBe("golden-vows");
    expect(again.palette).toEqual(saved.palette);
    expect(themeForTemplate("golden-vows")?.templateIds).toContain("cream-gold-wedding");
  });
  it("a saved book made from the Namibia sample magazine still finds its own pictures", () => {
    const own = getInteriorData("namibia-sample-magazine")!;
    expect(own.id).toBe("namibia-sample-magazine");
    expect(own.images.length).toBe(15);
    expect(getInteriorData("magazine-coast")!.id).toBe("travel-magazine");
    expect(getInteriorData("cream-gold-wedding")).toBeUndefined();
  });
});

describe("cover art in the travel designs", () => {
  const travel = DESIGN_TEMPLATES.filter((t) => t.coverArt);
  it("holds the ten old destination covers as art choices of three templates, not as templates", () => {
    expect(travel.map((t) => t.id)).toEqual([
      "dune-red-travel",
      "coast-travel",
      "bush-green-travel",
    ]);
    expect(travel.flatMap((t) => t.coverArt!.map((a) => a.linkId)).sort()).toEqual(
      OLD_IDS.filter((id) => id.startsWith("cover-")).sort(),
    );
  });
  it("an art choice keeps the template id, pages and layouts and changes only the cover", () => {
    const base = getDesignTemplate("dune-red-travel")!;
    const art = withCoverArt(base, "deadvlei")!;
    expect(art.id).toBe(base.id);
    expect(art.layouts).toEqual(base.layouts);
    expect(art.palette.paper).toBe(base.palette.paper);
    expect(art.palette.cover).not.toBe(base.palette.cover);
    expect(art.cover.style).toBe("minimal");
    expect(art.cover.items?.some((i) => i.decoration === "wc-deadvlei")).toBe(true);
    expect(withCoverArt(base, "etosha")).toBeUndefined();
  });
  it("choosing art again on a book that already uses the template changes the cover and keeps the pages", () => {
    const base = getDesignTemplate("dune-red-travel")!;
    const first = selectCoverDesign(
      migrateStudio({ title: "Our trip", order: ["a"], layouts: [1] }),
      base,
      "travel",
      ["a"],
    );
    const next = selectCoverDesign(first, withCoverArt(base, "kolmanskop")!, "travel", ["a"]);
    expect(next.front.items?.some((i) => i.decoration === "wc-kolmanskop")).toBe(true);
    expect(next.pages).toEqual(first.pages);
  });
});

describe("themes list every template", () => {
  it("each template is in a theme, and every theme id is a real template", () => {
    for (const t of DESIGN_TEMPLATES) expect(themeForTemplate(t.id), t.id).toBeDefined();
    for (const theme of BOOK_THEMES)
      expect(getThemeTemplates(theme)).toHaveLength(theme.templateIds.length);
  });
  it("no theme lists a template twice, and no two covers in a theme show the same picture", () => {
    for (const theme of BOOK_THEMES) {
      expect(new Set(theme.templateIds).size).toBe(theme.templateIds.length);
      const covers = getThemeTemplates(theme)
        .filter((t) => !t.interior)
        .map((t) => samplePhotoKeys(t)[0]);
      expect(new Set(covers).size, theme.id).toBe(covers.length);
    }
  });
  it("old ids find their theme through the replacement", () => {
    for (const id of OLD_IDS) expect(themeForTemplate(id), id).toBeDefined();
  });
});

describe("sample pictures", () => {
  const plain = DESIGN_TEMPLATES.filter((t) => !t.interior);
  it("every plain template has six different pictures and every one exists, with a light copy", () => {
    expect(Object.keys(PHOTOS_BY_TEMPLATE).sort()).toEqual(plain.map((t) => t.id).sort());
    for (const t of plain) {
      const keys = samplePhotoKeys(t);
      expect(keys, t.id).toHaveLength(6);
      expect(new Set(keys).size, t.id).toBe(6);
      for (const k of keys) {
        expect(existsSync(join(root, "public", photoUrl(k))), photoUrl(k)).toBe(true);
        expect(existsSync(join(root, "public", thumbUrl(k))), thumbUrl(k)).toBe(true);
      }
    }
  });
  it("a cover art choice leads with its own picture and still shows no picture twice", () => {
    for (const t of DESIGN_TEMPLATES.filter((x) => x.coverArt))
      for (const a of t.coverArt!) {
        const keys = samplePhotoKeys(withCoverArt(t, a.id)!);
        expect(keys[0]).toBe(a.lead);
        expect(new Set(keys).size).toBe(keys.length);
      }
  });
  it("the retired picture with readable text is gone", () => {
    expect(existsSync(join(root, "public/samples/graduation-caps.jpg"))).toBe(false);
    expect(Object.keys(SAMPLE_PHOTOS)).not.toContain("graduation-caps");
  });
  it("preview copies are light: 50 KB each at most, six per card under 250 KB", () => {
    for (const k of Object.keys(SAMPLE_PHOTOS))
      expect(statSync(join(root, "public", thumbUrl(k))).size, k).toBeLessThan(51 * 1024);
    for (const t of plain)
      expect(
        samplePhotoKeys(t).reduce(
          (n, k) => n + statSync(join(root, "public", thumbUrl(k))).size,
          0,
        ),
        t.id,
      ).toBeLessThan(250 * 1024);
  });
  it("every preview url of a stored template has a light copy", () => {
    for (const t of DESIGN_TEMPLATES.filter((x) => x.interior))
      for (const i of t.interior!.images) {
        expect(existsSync(join(root, "public", previewUrlFor(i.src))), i.src).toBe(true);
      }
  });
  it("a gallery card never repeats the cover picture or any other picture", () => {
    for (const t of plain) {
      const pages = sampleCardPages(t);
      expect(pages).toHaveLength(4);
      const shown = pages.flatMap((p) => p.slots.map((s) => s.imageId));
      expect(shown, t.id).not.toContain("s1");
      expect(new Set(shown).size, t.id).toBe(shown.length);
      expect(shown.every((id) => id !== null)).toBe(true);
    }
  });
  it("a stored template card shows its own pages", () => {
    const t = getDesignTemplate("school-yearbook")!;
    expect(sampleCardPages(t)).toHaveLength(4);
    expect(templateToDesign(t.interior!).pages.length).toBeGreaterThanOrEqual(20);
  });
});

describe("applying a stored template to a book that has photos", () => {
  const book = () => migrateStudio({ title: "Our trip", order: [], layouts: [] });
  const texts = (d: ReturnType<typeof book>) =>
    d.pages.flatMap((p) => [
      p.text,
      ...(p.items ?? []).filter((i) => i.kind === "text").map((i) => i.text ?? ""),
    ]);
  for (const id of [
    "childrens-story-book",
    "family-cookbook",
    "school-yearbook",
    "travel-magazine",
    "portrait-gallery",
  ]) {
    it(`${id}: words become generic editable words, never the sample story or AI notes`, () => {
      const t = getDesignTemplate(id)!;
      const applied = applyDesignTemplate(book(), t, ["p1", "p2", "p3"]);
      const all = texts(applied).filter(Boolean);
      expect(all.length).toBeGreaterThan(5);
      expect(all.join(" | ")).not.toMatch(
        /\bAI\b|sample|generated|invented|Spitzkoppe|Kolmanskop|Swakopmund|candles|grandmother|Once upon/i,
      );
      const sampleWords = texts(templateToDesign(t.interior!)).filter((x) => x.length > 12);
      for (const w of sampleWords) expect(all).not.toContain(w);
    });
  }
  it("shows the sample words until the customer adds a photo", () => {
    const applied = applyDesignTemplate(book(), getDesignTemplate("childrens-story-book")!, []);
    expect(texts(applied).join(" ")).toMatch(/Once upon a morning/);
  });
});
