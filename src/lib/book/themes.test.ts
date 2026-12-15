import { describe, expect, it } from "vitest";
import { BOOK_THEMES, getBookTheme, getThemeTemplates } from "./themes";

describe("book themes", () => {
  it("offers the exact 6 occasion themes without memorial", () => {
    expect(BOOK_THEMES).toHaveLength(6);
    expect(BOOK_THEMES.map((t) => [t.id, t.name])).toEqual([
      ["wedding", "Weddings & Anniversaries"],
      ["baby", "Baby’s First Year"],
      ["birthday", "Birthdays"],
      ["graduation", "Graduation & Achievements"],
      ["travel", "Travel & Adventures"],
      ["family", "Family & Everyday Moments"],
    ]);
    expect(getBookTheme("memorial")).toBeUndefined();
  });

  it("maps legacy non-memorial theme ids in getBookTheme without exposing them in BOOK_THEMES", () => {
    expect(getBookTheme("anniversary")?.id).toBe("wedding");
    expect(getBookTheme("first-birthday")?.id).toBe("baby");
    expect(getBookTheme("friendship")?.id).toBe("birthday");
    expect(getBookTheme("general")?.id).toBe("family");
    expect(getBookTheme("other")?.id).toBe("family");
  });

  it.each(BOOK_THEMES)("$name has at least two real cover designs", (theme) => {
    expect(getThemeTemplates(theme).length).toBe(theme.templateIds.length);
    expect(theme.templateIds.length).toBeGreaterThanOrEqual(2);
  });
});
