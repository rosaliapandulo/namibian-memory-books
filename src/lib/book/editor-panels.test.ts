import { describe, expect, it, vi } from "vitest";
import { createPanelLoader, themesGalleryMode, closeThemesGallery, openThemesGallery } from "./editor-panels";

describe("createPanelLoader", () => {
  it("starts idle and does not import until asked", () => {
    const importer = vi.fn(async () => ({ default: 1 }));
    const loader = createPanelLoader(importer);
    expect(loader.status()).toBe("idle");
    expect(importer).not.toHaveBeenCalled();
  });

  it("goes loading, then ready, and imports only once", async () => {
    let finish!: (v: { default: number }) => void;
    const importer = vi.fn(() => new Promise<{ default: number }>((r) => { finish = r; }));
    const loader = createPanelLoader(importer);
    const seen: string[] = [];
    loader.subscribe(() => seen.push(loader.status()));
    const first = loader.load();
    const second = loader.load();
    expect(loader.status()).toBe("loading");
    finish({ default: 7 });
    expect((await first).default).toBe(7);
    expect(await second).toBe(await first);
    expect(loader.status()).toBe("ready");
    expect(importer).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(["loading", "ready"]);
  });

  it("reports an error and tries again on the next load", async () => {
    const importer = vi.fn<() => Promise<{ default: number }>>().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ default: 2 });
    const loader = createPanelLoader(importer);
    await expect(loader.load()).rejects.toThrow("offline");
    expect(loader.status()).toBe("error");
    expect((await loader.load()).default).toBe(2);
    expect(loader.status()).toBe("ready");
    expect(importer).toHaveBeenCalledTimes(2);
  });

  it("preload never throws", async () => {
    const loader = createPanelLoader(async () => { throw new Error("nope"); });
    await expect(loader.preload()).resolves.toBeUndefined();
    expect(loader.status()).toBe("error");
  });
});

describe("themes gallery", () => {
  it("opens over the editor so the page, tool and undo history stay put", () => {
    expect(themesGalleryMode("editor", true)).toBe("overlay");
    expect(themesGalleryMode("editor", false)).toBe("overlay");
  });
  it("is a full page only while a cover has not been chosen yet", () => {
    expect(themesGalleryMode("photos", false)).toBe("page");
    expect(themesGalleryMode("designs", false)).toBe("page");
  });
  it("open and close leave the step on the editor", () => {
    const open = openThemesGallery({ step: "editor", themesOpen: false });
    expect(open).toEqual({ step: "editor", themesOpen: true });
    expect(closeThemesGallery(open)).toEqual({ step: "editor", themesOpen: false });
  });
  it("from the photos step it still goes to the full page gallery", () => {
    expect(openThemesGallery({ step: "photos", themesOpen: false })).toEqual({ step: "designs", themesOpen: false });
  });
  it("closing the full page gallery goes back to the editor when a cover exists", () => {
    expect(closeThemesGallery({ step: "designs", themesOpen: false }, true)).toEqual({ step: "editor", themesOpen: false });
    expect(closeThemesGallery({ step: "designs", themesOpen: false }, false)).toEqual({ step: "photos", themesOpen: false });
  });
});
