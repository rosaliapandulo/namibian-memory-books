import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DESIGN_TEMPLATES, getDesignTemplate } from "@/lib/book/design-templates";
import { templateImages } from "@/lib/book/template-data";
import { sampleImages } from "./StudioTemplatePreview";

describe("theme preview imagery", () => {
  it("uses compact images on cards and full images in the sample book", () => {
    const wedding = getDesignTemplate("cream-gold-wedding")!;
    expect(sampleImages(wedding)["s1"]?.url).toBe("/samples/themes/wedding-640.webp");
    expect(sampleImages(wedding, "full")["s1"]?.url).toBe("/samples/themes/wedding.webp");
  });

  it("keeps the image slots and resolves local preview assets for every template", () => {
    for (const template of DESIGN_TEMPLATES) {
      const thumbnails = sampleImages(template);
      const full = sampleImages(template, "full");
      expect(Object.keys(thumbnails)).toEqual(Object.keys(full));
      if (template.interior) expect(Object.keys(full)).toEqual(Object.keys(templateImages(template.interior)));
      for (const image of [...Object.values(thumbnails), ...Object.values(full)]) {
        if (image.url.startsWith("/samples/themes/")) {
          expect(existsSync(`public${image.url}`), image.url).toBe(true);
        }
      }
    }
  });
});
