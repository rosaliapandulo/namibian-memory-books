import { describe, expect, it } from "vitest";
import { addStudioPhotoAt, migrateStudio, newStudioPage, type StudioDesign } from "./studio";
import { duplicateFreeSlot, removeFreeSlot, shiftFreeSlotLayer } from "./free-slot";

const setup = (): { design: StudioDesign; pageId: string } => {
  const page = newStudioPage("full-caption", ["p1"]);
  const d = { ...migrateStudio({ title: "T", order: [], layouts: [] }), pages: [page] };
  return { design: addStudioPhotoAt(d, page.id, "p2", { x: 50, y: 50 }), pageId: page.id };
};

describe("free photo slots", () => {
  it("removes a free photo and keeps the layout photos", () => {
    const { design, pageId } = setup();
    const next = removeFreeSlot(design, pageId, 1);
    expect(next.pages[0]!.slots).toHaveLength(1);
    expect(next.pages[0]!.slots[0]!.imageId).toBe("p1");
  });

  it("does not remove a layout photo", () => {
    const { design, pageId } = setup();
    expect(removeFreeSlot(design, pageId, 0)).toBe(design);
  });

  it("duplicates with an offset, keeps the picture and returns the new slot", () => {
    const { design, pageId } = setup();
    const r = duplicateFreeSlot(design, pageId, 1);
    const slots = r.design.pages[0]!.slots;
    expect(slots).toHaveLength(3);
    expect(r.slot).toBe(2);
    expect(slots[2]!.imageId).toBe("p2");
    expect(slots[2]!.free).toBe(true);
    expect(slots[2]!.frame!.x).toBeGreaterThan(slots[1]!.frame!.x);
    expect(slots[2]!.frame!.layer!).toBeGreaterThan(slots[1]!.frame!.layer!);
  });

  it("moves a free photo one layer forward or backward", () => {
    const { design, pageId } = setup();
    const start = design.pages[0]!.slots[1]!.frame!.layer!;
    expect(shiftFreeSlotLayer(design, pageId, 1, 1).pages[0]!.slots[1]!.frame!.layer).toBe(start + 1);
    expect(shiftFreeSlotLayer(design, pageId, 1, -1).pages[0]!.slots[1]!.frame!.layer).toBe(start - 1);
  });

  it("never goes below layer 0", () => {
    const { design, pageId } = setup();
    let d = design;
    for (let i = 0; i < 10; i++) d = shiftFreeSlotLayer(d, pageId, 1, -1);
    expect(d.pages[0]!.slots[1]!.frame!.layer).toBe(0);
  });
});
