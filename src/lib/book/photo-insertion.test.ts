import { expect, it } from "vitest";
import { addStudioPhotoAt, changeStudioLayout, migrateStudio, newStudioPage, updateStudioSlot } from "./studio";
it("inserts into the exact placeholder without changing neighbouring photos", () => {
  const d = migrateStudio({ title: "Test", order: [], layouts: [] });
  d.pages = [newStudioPage("two-columns", ["first"]), newStudioPage()];
  const p = d.pages[0]; if (!p) throw new Error("Missing page");
  const next = updateStudioSlot(d, p.id, 1, { imageId: "chosen" });
  expect(next.pages[0]?.slots[1]?.imageId).toBe("chosen");
  expect(next.pages[0]?.slots[0]).toEqual(p.slots[0]);
  expect(next.pages[1]).toEqual(d.pages[1]);
});
it("saves a movable photo at the clicked position and preserves it across layouts", () => {
  const d = migrateStudio({ title: "Test", order: [], layouts: [] });
  d.pages = [newStudioPage("text")];
  const p = d.pages[0]; if (!p) throw new Error("Missing page");
  const next = addStudioPhotoAt(d, p.id, "chosen", { x: 50, y: 40 });
  expect(next.pages[0]?.slots[0]).toMatchObject({ free: true, imageId: "chosen", frame: { x: 30, y: 25, w: 40, h: 30, rotation: 0 } });
  const changed = changeStudioLayout(next, p.id, "two-columns");
  expect(changed.pages[0]?.slots[2]).toEqual(next.pages[0]?.slots[0]);
  expect(JSON.parse(JSON.stringify(changed))).toEqual(changed);
});