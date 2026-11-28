window.__nmbRun = () => {
  /* Read-only page audit. Paste this whole file into the browser's javascript tool. It defines window.__nmbRun
     and runs it once; after moving to another page inside the app (links, no reload) call just: window.__nmbRun()
     After a full reload, paste again. On heavy pages (/create, /themes) set window.__nmbFocus = false first to skip the focus check. Returns a short JSON summary string. Change OPT below to tune it. It changes nothing on the page except:
     - it installs two listeners once (window "error" and console.error counters, window.__nmbAudit),
     - the focus check calls focus() on up to OPT.focusLimit tabbable elements and then restores focus. */
  const OPT = { minText: 12, touch: 44, floor: 24, radius: 4, bigFile: 200 * 1024, focus: window.__nmbFocus !== false, focusLimit: 40, list: 10, contrastLimit: 1500 };

  /* ---- console errors: only counts what happens after the first run on this page load */
  const W = window;
  if (!W.__nmbAudit) {
    W.__nmbAudit = { errors: 0, samples: [], since: new Date().toISOString() };
    W.addEventListener("error", (e) => { W.__nmbAudit.errors++; if (W.__nmbAudit.samples.length < 5) W.__nmbAudit.samples.push(String(e.message).slice(0, 120)); });
    W.addEventListener("unhandledrejection", (e) => { W.__nmbAudit.errors++; if (W.__nmbAudit.samples.length < 5) W.__nmbAudit.samples.push("rejection: " + String(e.reason).slice(0, 100)); });
    const orig = console.error;
    console.error = function (...a) { W.__nmbAudit.errors++; if (W.__nmbAudit.samples.length < 5) W.__nmbAudit.samples.push(a.map(String).join(" ").slice(0, 120)); return orig.apply(this, a); };
  }

  const L = (arr) => arr.slice(0, OPT.list);
  const vw = W.innerWidth, vh = W.innerHeight;
  const sel = (el) => {
    if (el.id) return el.tagName.toLowerCase() + "#" + el.id;
    const cls = [...el.classList].filter((c) => !/^(css|jsx|sc)-/.test(c)).slice(0, 2).join(".");
    const p = el.parentElement;
    return (p && p !== document.body ? p.tagName.toLowerCase() + ">" : "") + el.tagName.toLowerCase() + (cls ? "." + cls : "");
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    return s.visibility !== "hidden" && s.display !== "none" && parseFloat(s.opacity) > 0;
  };
  const bodyEls = [...document.body.querySelectorAll("*")].filter((e) => !["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "PATH", "TEMPLATE"].includes(e.tagName.toUpperCase()));

  /* ---- basics */
  const meta = {
    url: location.pathname + location.search,
    title: document.title,
    titleHasEmDash: document.title.includes("\u2014"),
    lang: document.documentElement.lang || null,
    viewportMeta: document.querySelector('meta[name="viewport"]')?.content || null,
    viewport: vw + "x" + vh,
    theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
    readyState: document.readyState,
  };

  /* ---- headings */
  const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible);
  let prev = 0; const skips = [];
  hs.forEach((h) => { const n = +h.tagName[1]; if (prev && n > prev + 1) skips.push(`h${prev} to h${n}: ${h.textContent.trim().slice(0, 40)}`); prev = n; });
  const headings = { h1Count: hs.filter((h) => h.tagName === "H1").length, order: L(hs.map((h) => h.tagName.toLowerCase() + " " + h.textContent.trim().replace(/\s+/g, " ").slice(0, 50))), levelSkips: L(skips) };

  /* ---- landmarks */
  const q = (s) => document.querySelectorAll(s).length;
  const landmarks = { banner: q("header, [role=banner]"), nav: q("nav, [role=navigation]"), main: q("main, [role=main]"), footer: q("footer, [role=contentinfo]"), aside: q("aside, [role=complementary]"), skipLink: !!document.querySelector('a[href^="#"][class*="skip" i], a[href="#main"], a[href="#content"]') };

  /* ---- text smaller than minimum, em dashes, contrast: one pass over text nodes */
  const small = new Map(); const dashes = []; const pairs = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  /* any CSS colour (rgb, oklch, color(srgb ...)) to {r,g,b,a} through a 1x1 canvas */
  const cx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); cx.canvas.width = cx.canvas.height = 1;
  const memo = new Map();
  const parse = (c) => {
    if (!c || c === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
    if (memo.has(c)) return memo.get(c);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data; const v = { r: d[0], g: d[1], b: d[2], a: +(d[3] / 255).toFixed(3) };
    memo.set(c, v); return v;
  };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgOf = (el) => {
    let stack = [], n = el, image = false;
    while (n && n.nodeType === 1) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== "none") image = true;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; }
      n = n.parentElement;
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base);
    return { color: base, image };
  };
  let tn, checked = 0, textNodes = 0;
  while ((tn = walker.nextNode())) {
    const t = tn.nodeValue; const el = tn.parentElement;
    if (!el || !t.trim() || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || !visible(el)) continue;
    textNodes++;
    const s = getComputedStyle(el);
    if (t.includes("\u2014")) dashes.push({ at: sel(el), text: t.trim().slice(Math.max(0, t.indexOf("\u2014") - 20), t.indexOf("\u2014") + 20) });
    const px = parseFloat(s.fontSize);
    if (px < OPT.minText) { const k = sel(el) + " " + px + "px"; small.set(k, (small.get(k) || 0) + 1); }
    if (checked < OPT.contrastLimit) {
      checked++;
      const fg = parse(s.color); if (!fg) continue;
      const { color: bg, image } = bgOf(el);
      const f = over(fg, bg); const l1 = lum(f), l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const large = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
      const key = s.color + " on " + `rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})` + (image ? " (has image or gradient behind: check by eye)" : "");
      const o = pairs.get(key) || { pair: key, ratio: +ratio.toFixed(2), large, count: 0, example: sel(el) + ": " + t.trim().slice(0, 30) };
      o.count++; pairs.set(key, o);
    }
  }
  const pairList = [...pairs.values()].sort((a, b) => b.count - a.count);
  const contrast = {
    textNodesChecked: checked,
    bodyText: (() => { const s = getComputedStyle(document.body); const bg = bgOf(document.body).color; const f = over(parse(s.color) || { r: 0, g: 0, b: 0, a: 1 }, bg); const a = lum(f), b = lum(bg); return { color: s.color, background: `rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`, ratio: +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2) }; })(),
    topPairs: L(pairList.slice(0, 6)),
    failing: L(pairList.filter((p) => p.ratio < (p.large ? 3 : 4.5)).sort((a, b) => b.count - a.count)),
  };

  /* ---- touch targets */
  const interactive = bodyEls.filter((e) => e.matches('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=menuitem],[tabindex]:not([tabindex="-1"])') && visible(e));
  const isInline = (e) => e.tagName === "A" && getComputedStyle(e).display === "inline" && !!e.closest("p,li,span,dd,td,label") && e.parentElement && e.parentElement.textContent.trim().length > e.textContent.trim().length + 10;
  const targets = { total: interactive.length, below44: [], below24: [], inlineLinksSkipped: 0 };
  interactive.forEach((e) => {
    if (isInline(e)) { targets.inlineLinksSkipped++; return; }
    const r = e.getBoundingClientRect(); const w = Math.round(r.width), h = Math.round(r.height);
    if (w <= 1 && h <= 1) { targets.hiddenUntilFocus = (targets.hiddenUntilFocus || 0) + 1; return; } /* skip links (sr-only) */
    const label = (e.getAttribute("aria-label") || e.textContent || e.getAttribute("name") || "").trim().replace(/\s+/g, " ").slice(0, 24);
    const item = `${sel(e)} "${label}" ${w}x${h}`;
    if (w < OPT.floor || h < OPT.floor) targets.below24.push(item);
    if (w < OPT.touch || h < OPT.touch) targets.below44.push(item);
  });
  targets.below44Count = targets.below44.length; targets.below24Count = targets.below24.length;
  targets.below44 = L(targets.below44); targets.below24 = L(targets.below24);

  /* ---- radius, gradients, shadows */
  const floating = (e) => { const s = getComputedStyle(e); return s.position === "fixed" || s.position === "sticky" || !!e.closest('[role=dialog],[role=menu],[role=listbox],[role=tooltip],[data-radix-popper-content-wrapper],[popover],dialog'); };
  const roundCards = [], gradients = [], shadows = [];
  bodyEls.forEach((e) => {
    if (!visible(e)) return;
    const s = getComputedStyle(e); const r = e.getBoundingClientRect();
    const rad = Math.max(parseFloat(s.borderTopLeftRadius) || 0, parseFloat(s.borderTopRightRadius) || 0);
    const hasBox = parseFloat(s.borderTopWidth) > 0 || (parseColorAlpha(s.backgroundColor) > 0) || s.boxShadow !== "none";
    if (rad > OPT.radius && hasBox && r.width >= 120 && r.height >= 60 && !/^(BUTTON|INPUT|SELECT|TEXTAREA|IMG|A)$/.test(e.tagName)) roundCards.push(`${sel(e)} radius ${rad}px ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (s.backgroundImage.includes("gradient") && !floating(e)) gradients.push(`${sel(e)} ${s.backgroundImage.slice(0, 50)}`);
    if (s.boxShadow !== "none" && !floating(e) && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !/ring|0px 0px 0px/.test(s.boxShadow.slice(0, 40))) shadows.push(`${sel(e)} ${s.boxShadow.slice(0, 50)}`);
  });
  function parseColorAlpha(c) { const p = parse(c); return p ? p.a : 0; }
  const style = { roundCards: { count: roundCards.length, items: L(roundCards) }, gradients: { count: gradients.length, items: L(gradients) }, shadows: { count: shadows.length, items: L(shadows) } };

  /* ---- images */
  const imgs = [...document.images];
  const res = performance.getEntriesByType("resource");
  const sizeOf = (u) => { const e = res.filter((x) => x.name === u).pop(); return e ? (e.encodedBodySize || e.transferSize || e.decodedBodySize || 0) : null; };
  const images = {
    total: imgs.length,
    missingAlt: L(imgs.filter((i) => !i.hasAttribute("alt")).map((i) => (i.currentSrc || i.src).split("/").pop().slice(0, 40))),
    emptyAltDecorative: imgs.filter((i) => i.getAttribute("alt") === "").length,
    missingWidthHeight: L(imgs.filter((i) => !(i.getAttribute("width") && i.getAttribute("height"))).map((i) => (i.currentSrc || i.src).split("/").pop().slice(0, 40))),
    missingWidthHeightCount: imgs.filter((i) => !(i.getAttribute("width") && i.getAttribute("height"))).length,
    broken: L(imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.src).map((i) => i.src.split("/").pop().slice(0, 40))),
    notLazyBelowFold: imgs.filter((i) => i.loading !== "lazy" && i.getBoundingClientRect().top > vh * 1.5).length,
    over200KB: L(res.filter((e) => /\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(e.name) || e.initiatorType === "img").map((e) => ({ file: e.name.split("/").pop().split("?")[0].slice(0, 50), kb: Math.round((e.encodedBodySize || e.transferSize || e.decodedBodySize) / 1024) })).filter((x) => x.kb * 1024 > OPT.bigFile).sort((a, b) => b.kb - a.kb)),
    note: "sizes come from resource timing; images served from cache or cross-origin without Timing-Allow-Origin can show 0 and are not listed",
  };

  /* ---- horizontal overflow */
  const de = document.documentElement;
  const scrollable = (e) => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const o = getComputedStyle(n).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
  const wide = bodyEls.filter((e) => visible(e) && e.getBoundingClientRect().right > vw + 1 && !scrollable(e) && getComputedStyle(e).position !== "fixed").map((e) => `${sel(e)} right ${Math.round(e.getBoundingClientRect().right)}`);
  const overflow = { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, horizontalScroll: de.scrollWidth > de.clientWidth + 1, wideElements: L(wide), wideCount: wide.length };

  /* ---- focus visibility */
  let focus = { skipped: true };
  if (OPT.focus) {
    const tabbable = interactive.filter((e) => e.tabIndex >= 0 && !e.disabled && !e.closest("[inert],[aria-hidden=true]")).slice(0, OPT.focusLimit);
    const prevFocus = document.activeElement; const none = [];
    const look = (e) => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.color].join("|"); };
    tabbable.forEach((e) => {
      try { const before = look(e); e.focus({ preventScroll: true }); const after = look(e); const s = getComputedStyle(e); const hasOutline = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0; if (before === after && !hasOutline) none.push(`${sel(e)} "${(e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 20)}"`); } catch (_) { /* ignore */ }
    });
    try { prevFocus && prevFocus.focus && prevFocus !== document.body ? prevFocus.focus({ preventScroll: true }) : document.activeElement && document.activeElement.blur(); } catch (_) { /* ignore */ }
    focus = { tabbableChecked: tabbable.length, noVisibleFocus: L(none), noVisibleFocusCount: none.length, note: "programmatic focus; Tab through the page by keyboard to confirm any hit" };
  }

  const dashSummary = { count: dashes.length, items: L(dashes) };
  const smallSummary = { count: [...small.values()].reduce((a, b) => a + b, 0), groups: L([...small.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} x${n}`)) };
  const result = { meta, headings, landmarks, smallText: smallSummary, targets, style, emDashes: dashSummary, images, overflow, contrast, focus, consoleErrors: { sinceFirstRun: W.__nmbAudit.errors, samples: W.__nmbAudit.samples, note: "run once early, then again after interacting; page load errors before the first run are not seen (use read_console_messages)" }, textNodes };
  /* The browser tool cuts long replies (about 1000 characters). So the full result is kept in window.__nmbAuditLast
     and a short summary is returned. Read one section at a time, for example:
       JSON.stringify(window.__nmbAuditLast.targets)      (also: headings, smallText, style, emDashes, images, overflow, contrast, focus, landmarks, meta) */
  W.__nmbAuditLast = result;
  const summary = {
    page: meta.url, title: meta.title.slice(0, 40), lang: meta.lang, theme: meta.theme, vp: meta.viewport,
    h1: headings.h1Count, headingSkips: headings.levelSkips.length, landmarks: Object.entries(landmarks).map(([k, v]) => k + ":" + (v === true ? 1 : v === false ? 0 : v)).join(" "),
    smallText: result.smallText.count, below44: targets.below44Count, below24: targets.below24Count,
    roundCards: roundCards.length, gradients: gradients.length, shadows: shadows.length, emDashes: dashes.length, titleDash: meta.titleHasEmDash,
    imgs: images.total, imgNoAlt: imgs.filter((i) => !i.hasAttribute("alt")).length, imgNoWH: images.missingWidthHeightCount, imgBroken: images.broken.length, img200KB: images.over200KB.length,
    hOverflow: overflow.horizontalScroll, contrastFail: contrast.failing.length, bodyContrast: contrast.bodyText.ratio, noFocusRing: focus.noVisibleFocusCount ?? "skipped", consoleErrors: W.__nmbAudit.errors,
  };
  return JSON.stringify(summary);
};
window.__nmbRun()
