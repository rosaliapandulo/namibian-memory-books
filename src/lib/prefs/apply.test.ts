import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_PREFS, PREFS_KEY, LEGACY_THEME_KEY } from "./prefs";
import { applyToRoot, prefsToAttrs, PREFS_INIT_SCRIPT, isThemedPath } from "./apply";

const NONE = { "data-text": null, "data-contrast": null, "data-motion": null, "data-readable": null, "data-underline": null };

describe("prefsToAttrs", () => {
  it("defaults are light, 100 percent, normal", () => {
    const r = prefsToAttrs(DEFAULT_PREFS, { systemDark: false, themed: true });
    expect(r.dark).toBe(false);
    expect(r.attrs).toEqual({ "data-theme": "light", ...NONE });
  });

  it("follows the device when the theme is system", () => {
    const p = { ...DEFAULT_PREFS, theme: "system" as const };
    expect(prefsToAttrs(p, { systemDark: true, themed: true }).dark).toBe(true);
    expect(prefsToAttrs(p, { systemDark: true, themed: true }).attrs["data-theme"]).toBe("dark");
    expect(prefsToAttrs(p, { systemDark: false, themed: true }).dark).toBe(false);
  });

  it("maps every option to an attribute", () => {
    const p = { ...DEFAULT_PREFS, theme: "dark" as const, textScale: 130 as const, contrast: "high" as const, reduceMotion: "on" as const, readableFont: true, underlineLinks: true };
    const r = prefsToAttrs(p, { systemDark: false, themed: true });
    expect(r.dark).toBe(true);
    expect(r.attrs).toEqual({ "data-theme": "dark", "data-text": "130", "data-contrast": "high", "data-motion": "reduce", "data-readable": "on", "data-underline": "on" });
  });

  it("leaves the print file page alone (always white, no scaling)", () => {
    const p = { ...DEFAULT_PREFS, theme: "dark" as const, textScale: 130 as const, contrast: "high" as const };
    const r = prefsToAttrs(p, { systemDark: true, themed: false });
    expect(r.dark).toBe(false);
    expect(Object.values(r.attrs).every((v) => v === null)).toBe(true);
  });

  it("knows which paths are themed", () => {
    expect(isThemedPath("/print")).toBe(false);
    expect(isThemedPath("/print/abc")).toBe(false);
    expect(isThemedPath("/printing-info")).toBe(true);
    expect(isThemedPath("/")).toBe(true);
  });
});

describe("applyToRoot", () => {
  it("sets and removes attributes and the dark class", () => {
    const el = document.createElement("html");
    applyToRoot(el, { dark: true, attrs: { "data-theme": "dark", ...NONE, "data-text": "115" } });
    expect(el.classList.contains("dark")).toBe(true);
    expect(el.getAttribute("data-text")).toBe("115");
    applyToRoot(el, { dark: false, attrs: { "data-theme": "light", ...NONE } });
    expect(el.classList.contains("dark")).toBe(false);
    expect(el.hasAttribute("data-text")).toBe(false);
  });
});

describe("PREFS_INIT_SCRIPT (runs before first paint)", () => {
  const run = (path = "/", systemDark = false) => {
    const el = document.documentElement;
    for (const a of ["data-theme", "data-text", "data-contrast", "data-motion", "data-readable", "data-underline"]) el.removeAttribute(a);
    el.classList.remove("dark");
    const mm = ((q: string) => ({ matches: q.includes("dark") ? systemDark : false, media: q })) as unknown as typeof window.matchMedia;
    new Function("location", "document", "localStorage", "matchMedia", PREFS_INIT_SCRIPT)({ pathname: path }, document, localStorage, mm);
    return el;
  };
  beforeEach(() => localStorage.clear());

  it("is small and guarded", () => {
    expect(PREFS_INIT_SCRIPT.length).toBeLessThan(800);
    expect(PREFS_INIT_SCRIPT).toMatch(/^try\{/);
    expect(PREFS_INIT_SCRIPT).toMatch(/catch/);
  });

  it("does nothing harmful with empty storage", () => {
    const el = run();
    expect(el.classList.contains("dark")).toBe(false);
    expect(el.hasAttribute("data-text")).toBe(false);
  });

  it("matches prefsToAttrs for saved prefs", () => {
    const saved = { v: 1, theme: "dark", textScale: 130, contrast: "high", reduceMotion: "on", readableFont: true, underlineLinks: true };
    localStorage.setItem(PREFS_KEY, JSON.stringify(saved));
    const el = run();
    expect(el.classList.contains("dark")).toBe(true);
    expect(el.getAttribute("data-theme")).toBe("dark");
    expect(el.getAttribute("data-text")).toBe("130");
    expect(el.getAttribute("data-contrast")).toBe("high");
    expect(el.getAttribute("data-motion")).toBe("reduce");
    expect(el.getAttribute("data-readable")).toBe("on");
    expect(el.getAttribute("data-underline")).toBe("on");
  });

  it("follows the device for system", () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ v: 1, theme: "system" }));
    expect(run("/", true).classList.contains("dark")).toBe(true);
    expect(run("/", false).classList.contains("dark")).toBe(false);
  });

  it("falls back to the old nmb-theme key", () => {
    localStorage.setItem(LEGACY_THEME_KEY, "dark");
    expect(run().classList.contains("dark")).toBe(true);
  });

  it("ignores junk values and damaged JSON", () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ v: 1, theme: "purple", textScale: 5, contrast: "x" }));
    const el = run();
    expect(el.classList.contains("dark")).toBe(false);
    expect(el.hasAttribute("data-text")).toBe(false);
    localStorage.setItem(PREFS_KEY, "{oops");
    expect(() => run()).not.toThrow();
  });

  it("skips the print file page", () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ v: 1, theme: "dark", textScale: 130 }));
    const el = run("/print/abc");
    expect(el.classList.contains("dark")).toBe(false);
    expect(el.hasAttribute("data-text")).toBe(false);
  });
});
