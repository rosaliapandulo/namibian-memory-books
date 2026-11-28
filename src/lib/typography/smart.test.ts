import { describe, expect, it } from "vitest";
import { smartTypography } from "./smart";

describe("smartTypography", () => {
  it("curls double quotes by position", () => {
    expect(smartTypography("She said \"hello\" to us.")).toBe("She said “hello” to us.");
    expect(smartTypography("\"Hi,\" he said")).toBe("“Hi,” he said");
  });
  it("uses a closing mark for apostrophes and opens single quotes after a space", () => {
    expect(smartTypography("Don't go")).toBe("Don’t go");
    expect(smartTypography("a 'quoted' word")).toBe("a ‘quoted’ word");
    expect(smartTypography("the '90s")).toBe("the ’90s");
  });
  it("makes an en dash from a spaced hyphen, a double hyphen and a number range", () => {
    expect(smartTypography("Windhoek - Swakopmund")).toBe("Windhoek – Swakopmund");
    expect(smartTypography("Windhoek -- Swakopmund")).toBe("Windhoek – Swakopmund");
    expect(smartTypography("pages 4-9")).toBe("pages 4–9");
  });
  it("makes an em dash from a double hyphen between words and an ellipsis from three dots", () => {
    expect(smartTypography("wait--what")).toBe("wait—what");
    expect(smartTypography("and then...")).toBe("and then…");
  });
  it("leaves a compound word hyphen alone", () => {
    expect(smartTypography("well-known")).toBe("well-known");
  });
  it("uses German quotes for German text", () => {
    expect(smartTypography("Er sagte \"Hallo\"", "de")).toBe("Er sagte „Hallo“");
  });
  it("is stable when run twice", () => {
    const once = smartTypography("\"Don't\" - she said...");
    expect(smartTypography(once)).toBe(once);
  });
});
