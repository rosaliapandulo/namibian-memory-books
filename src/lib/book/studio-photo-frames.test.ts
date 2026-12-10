import { describe, expect, it } from "vitest";
import { migrateStudio, placeStudioPhoto, removeStudioSlot, shiftStudioSlotLayer } from "./studio";

const book = () => migrateStudio({ title: "Test", order: ["a", "b"], layouts: [2] });

describe("editable template photo frames", () => {
  it.each([false, true])("removes a filled or empty built-in frame without moving its neighbour (empty: %s)", (empty) => {
    const design = book();
    const page = design.pages[0]!;
    if (empty) page.slots[0] = { ...page.slots[0]!, imageId: null };
    const updated = removeStudioSlot(design, page.id, 0);
    expect(updated.pages[0]?.slots[0]).toMatchObject({ hidden: true, imageId: null });
    expect(updated.pages[0]?.slots[1]).toBe(page.slots[1]);
    expect(page.slots[0]?.hidden).toBeUndefined();
    expect(JSON.parse(JSON.stringify(updated)).pages[0].slots[0].hidden).toBe(true);
    expect(placeStudioPhoto(updated, "a", page.id, 0)).toBe(updated);
  });
  it("moves an overlapping photo without moving its slot geometry or crop", () => {
    const design = book();
    const page = design.pages[0]!;
    const updated = shiftStudioSlotLayer(design, page.id, 0, 1);
    expect(updated.pages[0]?.slots.map(slot => slot.imageId)).toEqual(["a", "b"]);
    expect(updated.pages[0]?.slots.map(slot => slot.frame?.layer)).toEqual([1, 0]);
    expect(updated.pages[0]?.slots[0]?.crop).toBe(page.slots[0]?.crop);
  });
});
