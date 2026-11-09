import { describe, expect, it } from "vitest";
import { prepareCreationDraft, type CreationPhoto } from "./creation-draft";

const photo: CreationPhoto = {
  id: "photo-1", name: "family.png", url: "blob:family-photo",
  file: new File(["image"], "family.png", { type: "image/png" }),
};

describe("Creation continuation", () => {
  it("requires a nonblank book title", () => {
    expect(prepareCreationDraft("   ", [photo])).toEqual({ ok: false, field: "title" });
  });
  it("requires at least one photo", () => {
    expect(prepareCreationDraft("Family memories", [])).toEqual({ ok: false, field: "photos" });
  });
  it("passes the title and original selected files into the next step", () => {
    const result = prepareCreationDraft(" Family memories ", [photo]);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Expected a valid draft");
    expect(result.draft.title).toBe("Family memories");
    expect(result.draft.photos).toHaveLength(1);
    expect(result.draft.photos[0]?.file).toBe(photo.file);
    expect(result.draft.photos[0]?.url).toBe("blob:family-photo");
  });
});