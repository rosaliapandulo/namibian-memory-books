import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Reads the real colour tokens out of src/styles.css (the :root and .dark blocks)
 * and checks WCAG 2.x contrast for the pairs the site actually uses.
 */

const css = readFileSync(path.resolve(__dirname, "styles.css"), "utf8");

function block(selector: string): Record<string, string> {
  const start = css.search(new RegExp(`^${selector.replace(/[.[\]()]/g, "\\$&")}\\s*\\{`, "m"));
  if (start < 0) throw new Error(`block ${selector} not found`);
  const end = css.indexOf("\n}", start);
  const body = css.slice(css.indexOf("{", start) + 1, end);
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/^\s*--([\w-]+)\s*:\s*([^;]+);/gm)) out[m[1] as string] = (m[2] as string).trim();
  return out;
}

const light = block(":root");
const dark = { ...light, ...block(".dark") };
// High contrast sits on top of whichever theme is active (see the personal display settings block at the end of styles.css).
const highLight = { ...light, ...block(':root[data-contrast="high"]') };
const highDark = { ...dark, ...block(':root[data-contrast="high"]'), ...block(':root.dark[data-contrast="high"]') };

type RGB = [number, number, number];

function oklchToRgb(l: number, c: number, hDeg: number): RGB {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  // Return linear-light channels clamped to gamut.
  return lin.map((v) => Math.min(1, Math.max(0, v))) as RGB;
}

function toLinear(value: string): RGB {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1] as string, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    }) as RGB;
  }
  const ok = v.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (ok) return oklchToRgb(Number(ok[1]), Number(ok[2]), Number(ok[3]));
  throw new Error(`cannot parse colour "${value}"`);
}

function luminance(value: string): number {
  const [r, g, b] = toLinear(value);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

type Pair = [fg: string, bg: string, min: number, why: string];

const PAIRS: Pair[] = [
  ["foreground", "background", 7, "body text on page"],
  ["foreground", "card", 7, "text on cards"],
  ["card-foreground", "card", 7, "card text"],
  ["muted-foreground", "background", 4.5, "secondary text on page"],
  ["muted-foreground", "card", 4.5, "secondary text on cards"],
  ["muted-foreground", "muted", 4.5, "secondary text on quiet fills"],
  ["primary-foreground", "primary", 4.5, "text on the accent button"],
  ["primary-foreground", "primary-deep", 4.5, "text on the accent button, hover"],
  ["primary", "background", 4.5, "accent used as text/link"],
  ["primary-deep", "background", 4.5, "accent hover text"],
  ["ring", "background", 3, "focus ring"],
  ["ring", "card", 3, "focus ring on cards"],
  ["input", "background", 3, "field border on page"],
  ["input", "card", 3, "field border on cards"],
  ["success", "background", 4.5, "success text"],
  ["success-foreground", "success", 4.5, "text on success fill"],
  ["destructive", "background", 4.5, "error text"],
  ["destructive-foreground", "destructive", 4.5, "text on destructive fill"],
  ["secondary-foreground", "secondary", 4.5, "text on secondary button"],
  ["accent-foreground", "accent", 4.5, "text on hover fill"],
  ["gold-soft-foreground", "gold-soft", 4.5, "badge text"],
  ["accent-on-ink", "ink", 4.5, "accent word on dark overlays"],
  ["ink-foreground", "ink", 7, "text on ink surfaces"],
  ["foreground", "studio-canvas", 7, "editor section tabs on the desk"],
  ["muted-foreground", "studio-canvas", 4.5, "editor captions on the desk"],
  ["studio-ink", "studio-paper", 7, "Minimal line frame on the page paper"],
];

describe.each([
  ["light", light],
  ["dark", dark],
])("%s theme contrast", (_name, tokens) => {
  it.each(PAIRS)("%s on %s is at least %s:1 (%s)", (fg, bg, min) => {
    const f = tokens[fg];
    const b = tokens[bg];
    if (!f || !b) throw new Error(`token missing: --${fg} or --${bg}`);
    expect(ratio(f, b)).toBeGreaterThanOrEqual(min);
  });
});

/** High contrast: every text pair reaches 7:1, field borders and focus rings 3:1. */
const HIGH_PAIRS: Pair[] = [
  ["foreground", "background", 7, "body text"],
  ["foreground", "card", 7, "card text"],
  ["card-foreground", "card", 7, "card text"],
  ["popover-foreground", "popover", 7, "menu text"],
  ["muted-foreground", "background", 7, "secondary text on page"],
  ["muted-foreground", "card", 7, "secondary text on cards"],
  ["muted-foreground", "muted", 7, "secondary text on quiet fills"],
  ["primary-foreground", "primary", 7, "text on the accent button"],
  ["primary-foreground", "primary-deep", 7, "text on the accent button, hover"],
  ["primary", "background", 7, "accent used as text/link"],
  ["primary", "card", 7, "accent text on cards"],
  ["primary-deep", "background", 7, "accent hover text"],
  ["success", "background", 7, "success text"],
  ["success-foreground", "success", 7, "text on success fill"],
  ["destructive", "background", 7, "error text"],
  ["destructive-foreground", "destructive", 7, "text on destructive fill"],
  ["secondary-foreground", "secondary", 7, "text on secondary button"],
  ["accent-foreground", "accent", 7, "text on hover fill"],
  ["gold-soft-foreground", "gold-soft", 7, "badge text"],
  ["accent-on-ink", "ink", 7, "accent word on dark overlays"],
  ["ink-foreground", "ink", 7, "text on ink surfaces"],
  ["ring", "background", 3, "focus ring"],
  ["ring", "card", 3, "focus ring on cards"],
  ["input", "background", 3, "field border on page"],
  ["input", "card", 3, "field border on cards"],
  ["border", "background", 3, "dividers and card edges"],
  ["border", "card", 3, "card edges"],
  ["foreground", "studio-canvas", 7, "editor section tabs on the desk"],
  ["muted-foreground", "studio-canvas", 7, "editor captions on the desk"],
];

describe.each([
  ["high contrast light", highLight],
  ["high contrast dark", highDark],
])("%s", (_name, tokens) => {
  it.each(HIGH_PAIRS)("%s on %s is at least %s:1 (%s)", (fg, bg, min) => {
    const f = tokens[fg];
    const b = tokens[bg];
    if (!f || !b) throw new Error(`token missing: --${fg} or --${bg}`);
    expect(ratio(f, b)).toBeGreaterThanOrEqual(min);
  });
});

describe("token set", () => {
  it("keeps the teal ring and exposes teal", () => {
    expect(light["ring"]).toBe(light["teal"]);
    expect(dark["ring"]).toBe(dark["teal"]);
  });
});

describe("editor rail grows with the text size", () => {
  it("sizes the rail column in rem so a long label such as Backgrounds is not clipped at 130 percent text", () => {
    expect(css).toMatch(/\.studio-workspace \{ display: grid; grid-template-columns: 6rem /);
    expect(css).toMatch(/\.studio-rail-btn span \{[^}]*overflow-wrap: normal/);
  });
  it("sizes the open tools panel in rem and allows its button labels to wrap", () => {
    const ribbon = readFileSync(path.resolve(__dirname, "components/book/editor-ribbon.css"), "utf8");
    expect(ribbon).toMatch(/--studio-sidebar-width:\s*[\d.]+rem;/);
    expect(ribbon).toMatch(/> \.studio-dock-panel\s*\{[^}]*inline-size: var\(--studio-sidebar-width\)/);
    expect(ribbon).toMatch(/\.studio-ribbon \.studio-rail-btn\s*\{[^}]*white-space: normal/);
  });
});

describe("warning text on the dark page", () => {
  it("the warning colour itself reads on the dark page and on a tinted pill, because dark mode uses it for warning text", () => {
    expect(ratio(dark["warning"] as string, dark["background"] as string)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(dark["warning"] as string, dark["card"] as string)).toBeGreaterThanOrEqual(4.5);
  });
  it("source: every plain warning text class has a dark variant", () => {
    for (const f of ["components/admin/admin-ui.tsx", "components/admin/AdminShell.tsx", "components/book/PhotoFrameControls.tsx", "components/book/PrintFilesPanel.tsx", "routes/print.tsx"]) {
      const text = readFileSync(path.resolve(__dirname, f), "utf8");
      expect(text.match(/text-warning-foreground(?! dark:text-warning)/g) ?? []).toEqual([]);
    }
  });
});

describe("look kit pages and covers (the paper texture sits under every word)", () => {
  const kitCss = readFileSync(path.resolve(__dirname, "styles-kit.css"), "utf8");
  // The strongest the texture can ever be: the alpha row of each tile's colour matrix at full noise (0 to 1).
  const maxAlpha = [...kitCss.matchAll(/--kit-tex-(\w+):[^;]*?(?:\.(\d+)) 0 0 0 -\.(\d+)'/g)].map((m) => [m[1] as string, Number(`.${m[2]}`) - Number(`.${m[3]}`)] as const);
  const dim = (paper: string, a: number): string => {
    const [r, g, b] = toLinear(paper).map((c) => c * (1 - a)) as RGB;
    return `lin:${r},${g},${b}`;
  };
  const lum = (v: string): number => {
    if (!v.startsWith("lin:")) return luminance(v);
    const [r, g, b] = v.slice(4).split(",").map(Number) as RGB;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratioOf = (fg: string, bg: string) => { const a = lum(fg); const b = lum(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  it("found all four textures", () => { expect(maxAlpha.map((m) => m[0]).sort()).toEqual(["linen", "paper", "sand", "wash"]); });
  it("page text keeps 4.5:1 on every kit paper, even with the texture at its darkest (light and dark theme: pages use the book's own colours)", async () => {
    const { LOOK_KITS } = await import("@/lib/book/look-kit");
    const { getDesignTemplate } = await import("@/lib/book/design-templates");
    const low: string[] = [];
    for (const k of Object.values(LOOK_KITS)) {
      const t = getDesignTemplate(k.id)!;
      const a = maxAlpha.find((m) => m[0] === k.texture)![1];
      expect(ratioOf(t.palette.ink, dim(t.palette.paper, a)), `${k.id} ink on textured paper`).toBeGreaterThanOrEqual(4.5);
      const c = ratio(t.palette.coverText, t.palette.cover);
      if (c < 4.5) low.push(`${k.id} cover title ${c.toFixed(2)}`);
    }
    expect(low).toEqual([]);
  });
  it("source: the kit never recolours text, so a dark site theme cannot reach the page text", () => {
    expect(kitCss).not.toMatch(/(^|[^-])color\s*:/);
    expect(kitCss).not.toMatch(/\.dark/);
  });
});
