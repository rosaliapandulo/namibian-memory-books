import { describe, expect, it } from "vitest";
import { addCoverItem, clampCoverItem, duplicateCoverItem, moveCoverItemLayer, newCoverItem, removeCoverItem, resizeCoverItem, selectStudioCoverStyle, updateCoverItem, type StudioCover } from "./studio";

const cover: StudioCover = { style: "editorial", colour: "ivory", textColour: "dark", font: "serif", placement: "bottom", title: "T", subtitle: "", date: "", dedication: "", imageId: null };

describe("cover items", () => {
  it("adds, updates and deletes an item", () => {
    const item = newCoverItem("text");
    let c = addCoverItem(cover, item);
    c = updateCoverItem(c, item.id, { text: "Hello" });
    expect(c.items?.[0]?.text).toBe("Hello");
    expect(removeCoverItem(c, item.id).items).toEqual([]);
  });
  it("keeps items inside the 5–95% safe area", () => {
    const i = clampCoverItem({ ...newCoverItem("decoration"), x: 99, y: -10 });
    expect(i.x + i.w).toBeLessThanOrEqual(95);
    expect(i.y).toBe(5);
  });
  it("resizes photos proportionally", () => {
    const p = { ...newCoverItem("photo"), x: 10, y: 10, w: 40, h: 20 };
    const r = resizeCoverItem(p, 20, 0);
    expect(r.w / r.h).toBeCloseTo(2);
  });
  it("duplicates and reorders layers", () => {
    const a = newCoverItem("text"), b = newCoverItem("decoration");
    let c = addCoverItem(addCoverItem(cover, a), b);
    const d = duplicateCoverItem(c, a.id);
    expect(d.cover.items).toHaveLength(3);
    c = moveCoverItemLayer(c, a.id, 1);
    expect(c.items?.map((i) => i.id)).toEqual([b.id, a.id]);
  });
  it("cover style changes keep free elements", () => {
    const c = addCoverItem(cover, newCoverItem("text"));
    expect(selectStudioCoverStyle(c, "travel").items).toHaveLength(1);
  });
});
