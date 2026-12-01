import { describe, expect, it } from "vitest";
import { editorProgress } from "./editor-progress";
import { migrateStudio, newStudioPage, type StudioDesign } from "./studio";

const base = (): StudioDesign => migrateStudio({ title: "Trip", order: [], layouts: [] });
const withPages = (d: StudioDesign, pages: StudioDesign["pages"]): StudioDesign => ({ ...d, pages });
const filledPage = () => newStudioPage("full-caption", ["photo-1"]);
const emptyPage = () => newStudioPage("full-caption", []);

describe("editorProgress", () => {
  it("counts the cover and the pages that have something on them", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: "photo-0" } }, [filledPage(), filledPage(), emptyPage(), emptyPage()]);
    const p = editorProgress(d);
    expect(p.coverDone).toBe(true);
    expect(p.pagesFilled).toBe(2);
    expect(p.pages).toBe(4);
    expect(p.label).toBe("Cover and 2 of 4 pages filled");
    expect(p.done).toBe(3);
    expect(p.total).toBe(5);
  });

  it("says the cover still needs a photo", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: null, style: "editorial" } }, [filledPage(), emptyPage()]);
    const p = editorProgress(d);
    expect(p.coverDone).toBe(false);
    expect(p.label).toBe("Cover needs a photo. 1 of 2 pages filled");
  });

  it("treats a words-only cover as done", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: null, style: "minimal" } }, [filledPage()]);
    expect(editorProgress(d).coverDone).toBe(true);
  });

  it("says all pages when they are all filled", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: "photo-0" } }, [filledPage(), filledPage()]);
    expect(editorProgress(d).label).toBe("Cover and all 2 pages filled");
  });

  it("does not count a page that only holds a sample picture", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: "photo-0" } }, [newStudioPage("full-caption", ["s1"])]);
    expect(editorProgress(d).pagesFilled).toBe(0);
  });

  it("handles a book with no pages yet", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: "photo-0" } }, []);
    const p = editorProgress(d);
    expect(p.label).toBe("Cover filled. No pages added yet");
    expect(p.percent).toBe(100);
  });

  it("gives a percentage between 0 and 100", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: null, style: "editorial" } }, [emptyPage()]);
    expect(editorProgress(d).percent).toBe(0);
  });
});

describe("editorProgress with a sample picture on the cover", () => {
  it("does not count the cover while it still shows a sample picture", () => {
    const d = withPages({ ...base(), front: { ...base().front, imageId: "s1" } }, [filledPage()]);
    expect(editorProgress(d).coverDone).toBe(false);
  });
});
