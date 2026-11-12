import { describe, expect, it } from "vitest";
import { BOOK_THEMES, getThemeTemplates } from "./themes";

describe("book themes", () => {
  it("offers the 12 requested themes", () => expect(BOOK_THEMES).toHaveLength(12));
  it.each(BOOK_THEMES)("$name has at least two real cover designs", (theme) => {
    expect(getThemeTemplates(theme).length).toBe(theme.templateIds.length);
    expect(theme.templateIds.length).toBeGreaterThanOrEqual(2);
  });
});
