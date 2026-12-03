import { describe, expect, it } from "vitest";
import { resolveStudioLocation } from "./studio-location";
import { joinDraft, splitDraft, type StoredDraft } from "./local-draft";

const pages = [{ id: "a" }, { id: "b" }, { id: "c" }];

describe("local draft editing location", () => {
  it("opens the front cover for legacy drafts and invalid saved locations", () => {
    expect(resolveStudioLocation(pages, undefined)).toEqual({ section: "front" });
    expect(resolveStudioLocation(pages, { section: "unknown" })).toEqual({ section: "front" });
  });
  it("finds the same page after a reorder, rather than trusting the previous index", () => {
    expect(resolveStudioLocation([pages[1]!, pages[0]!, pages[2]!], { section: "pages", pageId: "b", pageIndex: 1 }))
      .toEqual({ section: "pages", pageId: "b", pageIndex: 0 });
  });
  it("falls back to the nearest page if the saved page was removed", () => {
    expect(resolveStudioLocation(pages, { section: "pages", pageId: "removed", pageIndex: 4 }))
      .toEqual({ section: "pages", pageId: "c", pageIndex: 2 });
    expect(resolveStudioLocation([], { section: "pages", pageId: "removed", pageIndex: 4 }))
      .toEqual({ section: "front" });
  });
  it("round-trips the last location and leaves the saved photo original untouched", () => {
    const file = new Blob(["original"]);
    const draft: StoredDraft = { title: "Etosha", photos: [{ id: "p", name: "p.jpg", file }], order: ["p"], layouts: [], step: "editor", savedAt: "now", studioLocation: {section: "back"} };
    const {record, blobs} = splitDraft(draft);
    expect(record.studioLocation).toEqual({section: "back"});
    const loaded = joinDraft(record, blobs);
    expect(resolveStudioLocation(pages, loaded.studioLocation)).toEqual({section: "back"});
    expect(loaded.photos[0]?.file).toBe(file);
  });
});
