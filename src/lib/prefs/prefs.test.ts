import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PREFS,
  LEGACY_THEME_KEY,
  MAX_PREFS_BYTES,
  PREFS_KEY,
  getPrefs,
  parsePrefs,
  resetPrefs,
  serialisePrefs,
  setPrefs,
  subscribePrefs,
  __resetPrefsCacheForTests,
} from "./prefs";

beforeEach(() => {
  localStorage.clear();
  __resetPrefsCacheForTests();
});

describe("parsePrefs", () => {
  it("returns safe defaults for missing, null or non-object data", () => {
    for (const bad of [undefined, null, 5, "x", [], true]) expect(parsePrefs(bad)).toEqual(DEFAULT_PREFS);
  });

  it("keeps valid values and replaces invalid ones field by field", () => {
    const p = parsePrefs({ v: 1, theme: "dark", textScale: 999, contrast: "high", reduceMotion: "nope", readableFont: "yes", underlineLinks: true });
    expect(p.theme).toBe("dark");
    expect(p.textScale).toBe(100);
    expect(p.contrast).toBe("high");
    expect(p.reduceMotion).toBe("system");
    expect(p.readableFont).toBe(false);
    expect(p.underlineLinks).toBe(true);
  });

  it("accepts every allowed text size", () => {
    for (const s of [100, 115, 130]) expect(parsePrefs({ textScale: s }).textScale).toBe(s);
  });

  it("reads files from a newer version without crashing and keeps what it understands", () => {
    const p = parsePrefs({ v: 7, theme: "system", somethingNew: { a: 1 } });
    expect(p.theme).toBe("system");
    expect(p.v).toBe(1);
    expect("somethingNew" in p).toBe(false);
  });

  it("keeps the reserved fields tidy and drops junk in them", () => {
    const p = parsePrefs({
      pins: { clipart: ["a", 3, "b"], bad: "x" },
      recents: { fonts: ["Lora"] },
      collapsed: { "panel:photos": true, other: "no" },
      railOrder: ["photos", 7, "text"],
      hintsOff: true,
      dismissedHints: ["h1", null],
    });
    expect(p.pins).toEqual({ clipart: ["a", "b"] });
    expect(p.recents).toEqual({ fonts: ["Lora"] });
    expect(p.collapsed).toEqual({ "panel:photos": true });
    expect(p.railOrder).toEqual(["photos", "text"]);
    expect(p.hintsOff).toBe(true);
    expect(p.dismissedHints).toEqual(["h1"]);
  });

  it("does not pollute prototypes", () => {
    const p = parsePrefs(JSON.parse('{"pins":{"__proto__":["x"]},"collapsed":{"__proto__":true}}'));
    expect(({} as Record<string, unknown>)["x"]).toBeUndefined();
    expect(Object.keys(p.pins)).toEqual([]);
    expect(Object.keys(p.collapsed)).toEqual([]);
  });
});

describe("serialisePrefs", () => {
  it("stays under 4 KB even with huge reserved fields", () => {
    const big = parsePrefs({ pins: { clipart: Array.from({ length: 5000 }, (_, i) => `item-${i}`) }, theme: "dark" });
    const s = serialisePrefs(big);
    expect(s.length).toBeLessThanOrEqual(MAX_PREFS_BYTES);
    expect(JSON.parse(s).theme).toBe("dark");
  });
});

describe("store", () => {
  it("defaults when storage is empty", () => {
    expect(getPrefs()).toEqual(DEFAULT_PREFS);
  });

  it("writes under nmb-prefs-v1 and reads it back", () => {
    setPrefs({ theme: "dark", textScale: 130 });
    expect(JSON.parse(localStorage.getItem(PREFS_KEY)!).textScale).toBe(130);
    __resetPrefsCacheForTests();
    expect(getPrefs().theme).toBe("dark");
    expect(getPrefs().textScale).toBe(130);
  });

  it("migrates the old nmb-theme key so nobody loses their choice", () => {
    localStorage.setItem(LEGACY_THEME_KEY, "dark");
    expect(getPrefs().theme).toBe("dark");
  });

  it("prefers the new key over the old one", () => {
    localStorage.setItem(LEGACY_THEME_KEY, "dark");
    localStorage.setItem(PREFS_KEY, JSON.stringify({ v: 1, theme: "light" }));
    expect(getPrefs().theme).toBe("light");
  });

  it("keeps the old key in step for light and dark so an older page still agrees", () => {
    setPrefs({ theme: "dark" });
    expect(localStorage.getItem(LEGACY_THEME_KEY)).toBe("dark");
    setPrefs({ theme: "system" });
    expect(localStorage.getItem(LEGACY_THEME_KEY)).toBeNull();
  });

  it("survives damaged JSON", () => {
    localStorage.setItem(PREFS_KEY, "{not json");
    expect(getPrefs()).toEqual(DEFAULT_PREFS);
  });

  it("survives storage that throws on read and write", () => {
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    expect(() => setPrefs({ theme: "dark" })).not.toThrow();
    expect(getPrefs().theme).toBe("dark");
    get.mockRestore();
    set.mockRestore();
  });

  it("returns the same object until something changes and notifies subscribers", () => {
    const a = getPrefs();
    expect(getPrefs()).toBe(a);
    const fn = vi.fn();
    const off = subscribePrefs(fn);
    setPrefs({ contrast: "high" });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(getPrefs()).not.toBe(a);
    off();
    setPrefs({ contrast: "normal" });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("does not notify when nothing really changed", () => {
    setPrefs({ theme: "dark" });
    const fn = vi.fn();
    subscribePrefs(fn);
    setPrefs({ theme: "dark" });
    expect(fn).not.toHaveBeenCalled();
  });

  it("follows changes made in another tab", () => {
    getPrefs();
    const fn = vi.fn();
    subscribePrefs(fn);
    localStorage.setItem(PREFS_KEY, JSON.stringify({ v: 1, theme: "dark" }));
    window.dispatchEvent(new StorageEvent("storage", { key: PREFS_KEY }));
    expect(fn).toHaveBeenCalled();
    expect(getPrefs().theme).toBe("dark");
  });

  it("reset clears only our keys", () => {
    localStorage.setItem("other-app", "keep");
    localStorage.setItem("nmb-draft-1", "keep too");
    setPrefs({ theme: "dark", textScale: 115 });
    resetPrefs();
    expect(localStorage.getItem(PREFS_KEY)).toBeNull();
    expect(localStorage.getItem(LEGACY_THEME_KEY)).toBeNull();
    expect(localStorage.getItem("other-app")).toBe("keep");
    expect(localStorage.getItem("nmb-draft-1")).toBe("keep too");
    expect(getPrefs()).toEqual(DEFAULT_PREFS);
  });
});
