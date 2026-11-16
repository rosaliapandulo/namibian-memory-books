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

describe("Draft store v2 split", () => {
  it("keeps photo blobs out of the draft record and joins them back by id", async () => {
    const { splitDraft, joinDraft } = await import("./local-draft");
    const a = new Blob(["a"]), b = new Blob(["b"]);
    const draft = { title: "T", photos: [{ id: "a", name: "a.jpg", file: a }, { id: "b", name: "b.jpg", file: b }], order: ["b", "a"], layouts: [], step: "editor" as const, savedAt: "now" };
    const { record, blobs } = splitDraft(draft);
    expect(record.photos).toEqual([{ id: "a", name: "a.jpg" }, { id: "b", name: "b.jpg" }]);
    expect(JSON.stringify(record)).not.toContain("Blob");
    expect(joinDraft(record, blobs)).toEqual(draft);
  });
  it("migrates v1 records that still hold blobs, and drops photos whose blob is gone", async () => {
    const { joinDraft } = await import("./local-draft");
    const a = new Blob(["a"]);
    const v1 = { title: "T", photos: [{ id: "a", name: "a.jpg", file: a }, { id: "x", name: "x.jpg" }], order: ["a", "x"], layouts: [], step: "editor" as const, savedAt: "now" };
    const joined = joinDraft(v1, new Map());
    expect(joined.photos.map((p) => p.id)).toEqual(["a"]);
    expect(joined.order).toEqual(["a"]);
  });
});
