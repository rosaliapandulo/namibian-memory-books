import { describe, expect, it } from "vitest";
import { buildPages, moveItem } from "./local-draft";

describe("Editor page arrangement", () => {
  it("puts 1, 2 or 3 photos on each page by its layout, in photo order", () => {
    expect(buildPages(["a", "b", "c", "d", "e", "f"], [1, 2, 3])).toEqual([
      { layout: 1, photoIds: ["a"] },
      { layout: 2, photoIds: ["b", "c"] },
      { layout: 3, photoIds: ["d", "e", "f"] },
    ]);
  });
  it("uses one large photo for pages without a chosen layout", () => {
    expect(buildPages(["a", "b"], [])).toHaveLength(2);
  });
  it("reorders photos", () => {
    expect(moveItem(["a", "b", "c"], 2, 1)).toEqual(["a", "c", "b"]);
  });
});
