import { describe, expect, it } from "vitest";
import { SIZES } from "@/lib/catalog";
import { defaultProductChoice } from "@/lib/shop";

describe("defaultProductChoice", () => {
  it("pre-selects the first orderable size and Matte, so Start creating is never dead on arrival", () => {
    const choice = defaultProductChoice(SIZES, ["square-20", "square-30"]);
    expect(choice.size).toBe("square-20");
    expect(choice.finish).toBe("matte");
  });
  it("skips sizes marked coming soon", () => {
    expect(defaultProductChoice(SIZES, ["square-30"]).size).toBe("square-30");
  });
  it("returns no size when none can be ordered", () => {
    expect(defaultProductChoice(SIZES, []).size).toBeNull();
  });
});
