import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { designToTemplate, type StudioTemplateData } from "../template-data";
import { buildSampleBook, SAMPLE_BOOK_IDS } from "../sample-book-registry";
import { SAMPLE_CREDIT } from "../sample-book";

const here = dirname(fileURLToPath(import.meta.url));
const CATEGORY: Record<string, StudioTemplateData["category"]> = {
  "namibia-sample-magazine": "Travel and Namibia",
  "travel-magazine": "Travel and Namibia",
  "portrait-gallery": "Friends and albums",
  "childrens-story-book": "Babies and children",
  "family-cookbook": "Family and heritage",
  "school-yearbook": "School and graduation",
};
const CONST_NAME: Record<string, string> = {
  "namibia-sample-magazine": "NAMIBIA_SAMPLE_MAGAZINE",
  "travel-magazine": "TRAVEL_MAGAZINE",
  "portrait-gallery": "PORTRAIT_GALLERY",
  "childrens-story-book": "CHILDRENS_STORY_BOOK",
  "family-cookbook": "FAMILY_COOKBOOK",
  "school-yearbook": "SCHOOL_YEARBOOK",
};
const fileOf = (id: string) => join(here, `${id}.ts`);
const render = (id: string, data: StudioTemplateData) =>
  `import type { StudioTemplateData } from "../template-data";\n\n// Made by designToTemplate from the sample book builder (src/lib/book/sample-book.ts, sample-book-more.ts, sample-book-new.ts).\n// Regenerate with: WRITE_SAMPLE_TEMPLATES=1 npx vitest run src/lib/book/templates-data\nexport const ${CONST_NAME[id]}: StudioTemplateData = ${JSON.stringify(data, null, 1)};\n`;

describe("sample book templates (generated data)", () => {
  for (const id of SAMPLE_BOOK_IDS) {
    it(`${id}: the committed data file is exactly what designToTemplate makes from the builder`, () => {
      const book = buildSampleBook(id);
      const data = designToTemplate(book.design, {
        id,
        name: book.name,
        category: CATEGORY[id]!,
        images: book.images,
        credit: SAMPLE_CREDIT,
      });
      const text = render(id, data);
      if (process.env["WRITE_SAMPLE_TEMPLATES"]) writeFileSync(fileOf(id), text);
      expect(existsSync(fileOf(id))).toBe(true);
      expect(readFileSync(fileOf(id), "utf8").replace(/\r\n/g, "\n")).toBe(text);
    });
  }
});
