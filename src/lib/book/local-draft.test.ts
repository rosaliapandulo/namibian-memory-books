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

describe("Safe draft restore", () => {
  it("keeps legacy embedded and separately stored originals with their existing order", async () => {
    const { restoreCompleteDraft } = await import("./local-draft");
    const a = new Blob(["legacy"]), b = new Blob(["separate"]);
    const record = { title: "T", photos: [{ id: "a", name: "a.jpg", file: a }, { id: "b", name: "b.jpg" }], order: ["b", "a"], layouts: [], step: "editor" as const, savedAt: "now" };
    expect(restoreCompleteDraft(record, new Map([["b", b]]))).toEqual({
      ...record,
      photos: [{ id: "a", name: "a.jpg", file: a }, { id: "b", name: "b.jpg", file: b }],
    });
  });
  it("rejects an incomplete restore without pruning the stored references; a retry can recover them", async () => {
    const { restoreCompleteDraft } = await import("./local-draft");
    const original = new Blob(["original"]);
    const record = { title: "T", photos: [{ id: "a", name: "a.jpg" }], order: ["a"], layouts: [], step: "editor" as const, savedAt: "now" };
    expect(() => restoreCompleteDraft(record, new Map())).toThrow("Could not restore all");
    expect(record.order).toEqual(["a"]);
    expect(restoreCompleteDraft(record, new Map([["a", original]])).photos[0]?.file).toBe(original);
  });
});

describe("Several books in one browser", () => {
  const rec = (over: Record<string, unknown> = {}) => ({ title: "Trip", photos: [{ id: "a", name: "a.jpg" }, { id: "b", name: "b.jpg" }], order: ["a", "b"], layouts: [], step: "editor" as const, savedAt: "2026-11-16T10:00:00.000Z", draftId: "d1", ...over });

  it("summarises a book by its cover title, then its draft title, then a fallback", async () => {
    const { summarizeDraft } = await import("./local-draft");
    const { migrateStudio } = await import("./studio");
    const studio = migrateStudio({ title: "Etosha 2026", order: ["a", "b"], layouts: [] });
    expect(summarizeDraft(rec({ studio }), true)).toMatchObject({ id: "d1", title: "Etosha 2026", photos: 2, active: true, fromAccount: false });
    expect(summarizeDraft(rec(), false).title).toBe("Trip");
    expect(summarizeDraft(rec({ title: "  " }), false).title).toBe("Untitled book");
    expect(summarizeDraft(rec({ cloudProjectId: "p1" }), false).fromAccount).toBe(true);
  });

  it("only keeps a book that has a design or a photo", async () => {
    const { hasDraftContent } = await import("./local-draft");
    expect(hasDraftContent(undefined)).toBe(false);
    expect(hasDraftContent(rec({ photos: [] }))).toBe(false);
    expect(hasDraftContent(rec())).toBe(true);
  });

  it("lists the photos every book still needs, so one book's cleanup never removes another's", async () => {
    const { referencedPhotoIds } = await import("./local-draft");
    const ids = referencedPhotoIds([rec(), rec({ draftId: "d2", photos: [{ id: "b", name: "b.jpg" }, { id: "c", name: "c.jpg" }] })]);
    expect([...ids].sort()).toEqual(["a", "b", "c"]);
  });

  it("renames the draft and the cover title together", async () => {
    const { renamedRecord } = await import("./local-draft");
    const { migrateStudio } = await import("./studio");
    const studio = migrateStudio({ title: "Old name", order: [], layouts: [] });
    const out = renamedRecord(rec({ studio }), "  New name  ");
    expect(out.title).toBe("New name");
    expect(out.studio?.front.title).toBe("New name");
    expect(studio.front.title).toBe("Old name");
    expect(renamedRecord(rec(), "x".repeat(200)).title).toHaveLength(120);
  });
});
