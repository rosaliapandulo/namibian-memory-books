import type { PrintRasterizer, SpineRequest } from "./generate";
import type { RenderedImage, Rgb } from "./build";

/**
 * Browser only. Turns the print sheets that /print already shows (`.print-sheet`) into pictures, one at a time.
 *
 * Why pictures: the page is drawn by the same React renderer as the editor, with clip art, borders, text frames and
 * themes. Drawing all of that again with a PDF library would be a second renderer that drifts from the first. So each
 * sheet is serialised with its styles and fonts into an SVG, drawn on a canvas at print resolution, and placed in the
 * PDF at its exact size. The result looks the same as the screen by construction. The cost is that text is not live
 * (see docs/print-pdf.md for the decision and the way forward).
 *
 * Memory: one sheet at a time. Photos on the sheet are read one by one and shrunk only when they are much larger than
 * the sheet can show. Nothing is cached except the stylesheet text and the font files.
 */

const CSS_PX_PER_MM = 96 / 25.4;
/** A canvas side above this is refused by some browsers; we stay well under. */
const MAX_CANVAS_SIDE = 8192;

type Options = {
  /** Where the `.print-sheet` elements are. */
  root?: ParentNode;
  /** JPEG quality for the page pictures. */
  jpegQuality?: number;
};

const blobToDataUri = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result));
  r.onerror = () => reject(r.error ?? new Error("Could not read a file."));
  r.readAsDataURL(blob);
});

const canvasToBlob = (c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> => new Promise((resolve, reject) => {
  c.toBlob((b) => (b ? resolve(b) : reject(new Error("The browser could not make the picture."))), type, quality);
});

const loadImage = (src: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error("The browser could not draw a page."));
  img.src = src;
});

const toRgb = (r: number, g: number, b: number): Rgb => [r / 255, g / 255, b / 255];

/** Any CSS colour (hex, oklch, var already resolved) to 0..1 channels, through a 1 pixel canvas. */
function cssColourToRgb(colour: string): Rgb {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#ffffff";
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return toRgb(d[0]!, d[1]!, d[2]!);
}

const luminance = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export function createDomRasterizer(options: Options = {}): PrintRasterizer {
  const root = options.root ?? document;
  const quality = options.jpegQuality ?? 0.92;
  const dataUriCache = new Map<string, string>();
  let baseCss: string | null = null;
  const fontCss = new Map<string, string>();

  /** A file as a data URI. Photos far larger than the sheet can show are shrunk; everything else is passed through as it is. */
  async function inlineUrl(url: string, maxLongEdge: number | null): Promise<string> {
    if (url.startsWith("data:")) return url;
    const abs = new URL(url, document.baseURI).href;
    const key = `${abs}|${maxLongEdge ?? ""}`;
    const hit = dataUriCache.get(key);
    if (hit) return hit;
    const res = await fetch(abs);
    if (!res.ok) throw new Error("A photo or font could not be read.");
    const blob = await res.blob();
    let out: string;
    if (maxLongEdge && /^image\/(jpeg|png|webp)$/.test(blob.type)) {
      const probe = await createImageBitmap(blob, { imageOrientation: "from-image" });
      const long = Math.max(probe.width, probe.height);
      if (long > maxLongEdge * 1.25) {
        const k = maxLongEdge / long;
        const w = Math.round(probe.width * k), h = Math.round(probe.height * k);
        probe.close();
        const small = await createImageBitmap(blob, { imageOrientation: "from-image", resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d")!.drawImage(small, 0, 0);
        small.close();
        out = await blobToDataUri(await canvasToBlob(c, "image/jpeg", 0.92));
        c.width = c.height = 0;
      } else {
        probe.close();
        out = await blobToDataUri(blob);
      }
    } else {
      out = await blobToDataUri(blob);
    }
    // Keep fonts and small files for the next sheet; do not keep photos (they are big and used once or twice).
    if (!maxLongEdge) dataUriCache.set(key, out);
    return out;
  }

  /** Replace every url(...) in some CSS with a data URI. */
  async function inlineCssUrls(css: string, base: string): Promise<string> {
    const re = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
    const found = [...css.matchAll(re)];
    let out = css;
    for (const m of found) {
      const raw = m[2]!;
      if (raw.startsWith("data:") || raw.startsWith("#")) continue;
      try {
        const data = await inlineUrl(new URL(raw, base).href, null);
        out = out.split(m[0]).join(`url("${data}")`);
      } catch { /* a missing decoration must not stop the file */ }
    }
    return out;
  }

  function collectCss(): { rules: string[]; fontFaces: { family: string; css: string; base: string }[] } {
    const rules: string[] = [];
    const fontFaces: { family: string; css: string; base: string }[] = [];
    const walk = (list: CSSRuleList, base: string) => {
      for (const rule of Array.from(list)) {
        if (rule instanceof CSSFontFaceRule) {
          const family = rule.style.getPropertyValue("font-family").replace(/["']/g, "").trim();
          fontFaces.push({ family, css: rule.cssText, base });
        } else rules.push(rule.cssText);
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try { walk(sheet.cssRules, sheet.href ?? document.baseURI); } catch { /* a stylesheet from another site cannot be read; we have none */ }
    }
    return { rules, fontFaces };
  }

  async function getBaseCss(): Promise<string> {
    if (baseCss !== null) return baseCss;
    const { rules } = collectCss();
    baseCss = rules.join("\n").replace(/:root/g, ".pdf-root");
    return baseCss;
  }

  async function getFontCss(families: Set<string>): Promise<string> {
    const { fontFaces } = collectCss();
    const parts: string[] = [];
    for (const f of fontFaces) {
      if (!families.has(f.family)) continue;
      const key = f.css;
      let css = fontCss.get(key);
      if (!css) { css = await inlineCssUrls(f.css, f.base); fontCss.set(key, css); }
      parts.push(css);
    }
    return parts.join("\n");
  }

  /** Font families that the sheet really uses, read from the original elements. */
  function usedFamilies(el: Element): Set<string> {
    const out = new Set<string>();
    const add = (el: Element) => getComputedStyle(el).fontFamily.split(",").forEach((n) => out.add(n.replace(/["']/g, "").trim()));
    add(el);
    el.querySelectorAll("*").forEach(add);
    return out;
  }

  async function inlineImages(clone: HTMLElement, maxLongEdge: number): Promise<void> {
    for (const img of Array.from(clone.querySelectorAll("img"))) {
      const src = img.getAttribute("src");
      if (src) img.setAttribute("src", await inlineUrl(src, maxLongEdge));
      img.removeAttribute("srcset");
      img.removeAttribute("loading");
    }
    for (const el of Array.from(clone.querySelectorAll<HTMLElement>("[style*='url(']"))) {
      el.setAttribute("style", await inlineCssUrls(el.getAttribute("style") ?? "", document.baseURI));
    }
    for (const im of Array.from(clone.querySelectorAll("image"))) {
      const href = im.getAttribute("href") ?? im.getAttribute("xlink:href");
      if (href) im.setAttribute("href", await inlineUrl(href, maxLongEdge));
    }
  }

  async function sheet(index: number, sheetMm: { w: number; h: number }, dpi: number): Promise<RenderedImage> {
    const sheets = Array.from(root.querySelectorAll<HTMLElement>(".print-sheet"));
    const src = sheets[index];
    if (!src) throw new Error("The page to print is not on screen. Open the print page again.");
    const wPx = Math.round((sheetMm.w / 25.4) * dpi), hPx = Math.round((sheetMm.h / 25.4) * dpi);
    if (Math.max(wPx, hPx) > MAX_CANVAS_SIDE) throw new Error("This page is too large to draw at print resolution in this browser.");
    await document.fonts.ready;

    const clone = src.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(".print-trim-guide").forEach((n) => n.remove());
    clone.style.zoom = "1";
    clone.style.boxShadow = "none";
    clone.style.margin = "0";
    clone.style.width = `${sheetMm.w}mm`;
    clone.style.height = `${sheetMm.h}mm`;
    await inlineImages(clone, Math.max(wPx, hPx));

    const body = getComputedStyle(document.body);
    const css = `${await getFontCss(usedFamilies(src))}\n${await getBaseCss()}`;
    const wrap = document.createElement("div");
    wrap.className = "pdf-root";
    wrap.setAttribute("style", `width:${sheetMm.w}mm;height:${sheetMm.h}mm;margin:0;padding:0;overflow:hidden;font-family:${body.fontFamily};color:${body.color};background:#fff;line-height:${body.lineHeight};font-size:${body.fontSize};`);
    const style = document.createElement("style");
    style.textContent = css;
    wrap.append(style, clone);
    wrap.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
    const xhtml = new XMLSerializer().serializeToString(wrap);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sheetMm.w * CSS_PX_PER_MM}" height="${sheetMm.h * CSS_PX_PER_MM}"><foreignObject x="0" y="0" width="100%" height="100%">${xhtml}</foreignObject></svg>`;
    // A data address (not a blob address) keeps the canvas readable in Chrome.
    const url = await blobToDataUri(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    const canvas = document.createElement("canvas");
    canvas.width = wPx; canvas.height = hPx;
    try {
      const img = await loadImage(url);
      const ctx = canvas.getContext("2d", { willReadFrequently: false })!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, wPx, hPx);
      ctx.drawImage(img, 0, 0, wPx, hPx);
      img.src = "";
      const probe = ctx.getImageData(2, 2, 3, 3).data;
      const edge = toRgb(probe[16]!, probe[17]!, probe[18]!);
      const blob = await canvasToBlob(canvas, "image/jpeg", quality);
      return { bytes: new Uint8Array(await blob.arrayBuffer()), format: "jpeg", widthPx: wPx, heightPx: hPx, edge };
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  async function spine(req: SpineRequest): Promise<RenderedImage | null> {
    const wPx = Math.max(1, Math.round((req.widthMm / 25.4) * req.dpi)), hPx = Math.round((req.heightMm / 25.4) * req.dpi);
    if (Math.max(wPx, hPx) > MAX_CANVAS_SIDE) return null;
    const rootStyle = getComputedStyle(document.documentElement);
    const bg: Rgb = req.colour === "cover" ? req.coverColour : cssColourToRgb(rootStyle.getPropertyValue(`--studio-${req.colour}`).trim() || "#ffffff");
    const darkBackground = luminance(bg) < 0.5;
    const c = document.createElement("canvas");
    c.width = wPx; c.height = hPx;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = `rgb(${Math.round(bg[0] * 255)},${Math.round(bg[1] * 255)},${Math.round(bg[2] * 255)})`;
    ctx.fillRect(0, 0, wPx, hPx);
    const family = `"Cormorant Garamond", serif`;
    try { await document.fonts.load(`500 40px ${family}`); } catch { /* falls back to serif */ }
    ctx.fillStyle = darkBackground ? "#fbf7ee" : "#2b2622";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // The text runs top to bottom (as the editor's vertical-rl strip), centred on the spine, and fits both ways.
    const maxAlong = hPx * 0.7, maxAcross = wPx * 0.6;
    let size = Math.min(maxAcross, (18 / 72) * req.dpi);
    ctx.font = `500 ${size}px ${family}`;
    const measured = ctx.measureText(req.text).width;
    if (measured > maxAlong) { size = (size * maxAlong) / measured; ctx.font = `500 ${size}px ${family}`; }
    ctx.save();
    ctx.translate(wPx / 2, hPx / 2);
    ctx.rotate(Math.PI / 2);
    ctx.fillText(req.text, 0, 0);
    ctx.restore();
    const blob = await canvasToBlob(c, "image/png");
    c.width = c.height = 0;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), format: "png", widthPx: wPx, heightPx: hPx, edge: bg };
  }

  return { sheet, spine };
}
