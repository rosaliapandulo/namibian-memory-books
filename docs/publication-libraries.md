# Publication libraries: what we can use or integrate (research, 28 Nov 2026)

Scope: four publication types (high-end magazine, photo book, text book, children's book) on React 19 + TanStack Start (nitro, Cloudflare Workers), slow Namibian connections, non-technical owner, Namibian printer needing print-ready PDF, no Lovable credits, free or cheap preferred.

How verified: versions, licences, last-publish dates and unpacked sizes below come from the npm registry on 28 Nov 2026 (https://registry.npmjs.org/<pkg>/latest). Cloudflare pricing and pretext behaviour were read from the pages cited. Everything else is marked "(from knowledge, re-check before building)". Unpacked size is npm package size, NOT the gzipped bundle a customer downloads; measure with bundlephobia or the Vite visualizer before committing.

Legend: Effort S (under 2 days) / M (about 1 week) / L (multi-week). Verdict: USE NOW / USE LATER / STUDY / SKIP.

## Key finding up front

Our biggest gap is not a library. It is that print.tsx relies on the browser's Save as PDF. That gives RGB, no bleed or crop marks, no embedded-font control, and no PDF/X. A Namibian printer will almost certainly want a PDF with 3 mm bleed, fonts embedded, 300 dpi images, and usually CMYK or at least a declared profile. No free JS tool makes true PDF/X-1a or X-4 end to end. The realistic path is:

1. Make the browser PDF good (CSS @page bleed, marks, correct page size) = cheap, now.
2. Add an optional server-side step (Cloudflare Browser Rendering, or a one-off desktop Ghostscript run by the owner/printer) for the print-shop-grade file.
3. Ask the printer what they accept first. Many local digital printers accept RGB PDF with bleed. This question decides how much of section A is needed. It costs nothing.

---

## A. PDF generation for print

| Item | What it does | Licence / version | Size | Runs where | Fit | Effort | Risk | Verdict |
|---|---|---|---|---|---|---|---|---|
| CSS Paged Media in plain Chromium (`@page { size; margin; marks: crop cross; bleed: 3mm }`) | Page size, margin boxes (running heads, page counters via `counter(page)`), named pages | Web standard | 0 | Browser | Chromium supports `@page` size and margin boxes (since about v131). `marks` and `bleed` are NOT supported in Chromium (from knowledge, re-check) so bleed must be faked by making the page size trim+6 mm and drawing marks ourselves | S | Low | USE NOW (extend print.tsx) |
| Paged.js | Polyfill that implements Paged Media (bleed, crop marks, running heads, page counters, footnotes via `float: footnote`, cross refs) in the browser | MIT, 0.4.3, last publish 4 Oct 2024 | 5.9 MB unpacked (about 150 KB min+gz, from knowledge) | Browser only (needs DOM layout); not a Worker | Runs inside print.tsx, then browser prints. Gives footnotes and TOC page numbers for text books. Slower on 200+ page books, memory heavy | M | Medium: slow maintenance (13 months since last release), large books can hang the tab | USE LATER for text book (TOC, footnotes, running heads); skip for magazine |
| Headless Chromium via Cloudflare Browser Rendering (`@cloudflare/puppeteer` 2.0.1, Apache-2.0) | Real Chromium in Cloudflare, `page.pdf()` from a URL or HTML | Pricing page: Free plan 10 browser minutes/day, 3 concurrent; Paid 10 hrs/month included then $0.09/hr (https://developers.cloudflare.com/browser-rendering/platform/pricing/). Needs Workers Paid ($5/mo) for production (from knowledge) | Package 1.5 MB unpacked, server side only | Worker (binding), not browser | Perfect stack fit: same React renderer, same fonts, deterministic output, owner just clicks "Export". Still RGB, no PDF/X, no true bleed marks (Chromium limit) but page size trim+bleed works. Free tier of 10 min/day is enough for a handful of exports | M | Medium: Worker CPU/time limits on big books, images must be reachable by URL, fonts must be loaded | USE NOW as the primary "print PDF" button (after A1 CSS work) |
| Puppeteer (self-hosted) | Same as above but you run Chromium | Apache-2.0 | 150+ MB Chromium | Node server only | Needs a server we do not have | M | Ops burden | SKIP (CF Browser Rendering does this) |
| WeasyPrint | Python HTML/CSS to PDF; good Paged Media support, supports PDF/A and PDF/UA variants, bleed and marks supported (from knowledge) | BSD-3 | Python install | Python server only | Not Worker compatible. Could be run on a free-tier container or by the printer; effectively a second renderer that may lay out slightly differently from the browser preview | L | High (two layout engines) | STUDY only |
| Vivliostyle (`@vivliostyle/core` 2.47.0) | Best-in-class CSS typesetting engine: Paged Media incl. bleed, crop marks, footnotes, vertical text, running heads. Browser viewer + CLI | AGPL-3.0 | 5.5 MB unpacked | Browser and Node CLI | AGPL: if we serve it as part of our SaaS we must publish our modifications and arguably more; risky for a paid product | M | High licence risk | STUDY (read its CSS for bleed/marks patterns); do not ship |
| Typst via typst.ts (`@myriaddreamin/typst.ts` 0.7.0, Apache-2.0; Typst compiler Apache-2.0) | Modern typesetting language compiled to PDF; excellent line breaking, hyphenation, footnotes, columns, PDF/A and PDF/X-ish output options (from knowledge) | Apache-2.0 | WASM compiler about 8-10 MB (from knowledge) | Browser WASM and Node; Worker possible but heavy (re-check CF 10 MB compressed Worker size limit) | Would need a second layout language: we would translate our studio model to Typst markup. Great for text books (the best typography here), poor for free-form magazine layouts and children's art pages | L | Medium: two renderers diverge from the on-screen preview | USE LATER only if text-book quality demands it; otherwise STUDY |
| pdf-lib (1.17.1, MIT) | Create/modify PDFs: merge, embed fonts and images, draw rectangles, set TrimBox/BleedBox, add crop marks as vector lines | MIT; last published May 2022 (unmaintained, but stable). Fork `@cantoo/pdf-lib` 2.11.1 is maintained | 19 MB unpacked (about 400 KB min+gz, from knowledge) | Browser, Worker, Node (pure JS) | Best post-processor: take Chromium's PDF, add bleed/crop marks, set BleedBox/TrimBox, reorder pages, build imposition (spreads, signatures). Cannot convert RGB to CMYK | M | Low | USE NOW (use the `@cantoo/pdf-lib` fork) for marks, boxes and imposition |
| PDFKit (0.21.0, MIT) | Programmatic PDF drawing with embedded fonts and images, no HTML | MIT | 4.8 MB | Node, browser; Worker needs nodejs_compat (from knowledge) | Would mean re-implementing our page renderer in PDF drawing calls; text layout is manual | L | High duplication | SKIP |
| pdfmake (0.3.15, MIT) | Declarative JSON to PDF, tables, columns, headers/footers | MIT | 12 MB | Browser, Node | Same duplication problem; typography basic | M | Medium | SKIP |
| jsPDF (4.2.1, MIT) | Client PDF drawing, `html()` via html2canvas rasterises text | MIT | 30 MB unpacked | Browser | html2canvas path produces blurry rasters: unacceptable for print | M | High quality risk | SKIP |
| @react-pdf/renderer (4.9.2, MIT) | React components to PDF using Yoga flexbox and its own layout; real vector text, embedded fonts, hyphenation callback, orphans/widows | MIT | 320 KB own code + deps (fontkit, yoga wasm; about 500+ KB gz, from knowledge) | Browser and Node; Worker works with caveats (from knowledge, re-check) | Closest to our React model, but it is a SUBSET of CSS (no grid, limited absolute transforms, no CSS columns). We would maintain a second renderer. Good only if we constrain templates | L | Medium-high: parity drift between preview and PDF | STUDY (backup plan if Browser Rendering limits bite) |
| Ghostscript WASM (e.g. `@jspawn/ghostscript-wasm`) | `gs -sDEVICE=pdfwrite -dPDFX -sColorConversionStrategy=CMYK -sOutputICCProfile=...` converts RGB PDF to CMYK PDF/X-ish with ICC | AGPL-3.0 (Artifex) | About 15-20 MB WASM (from knowledge) | Browser (WASM) or Node; not realistic in Worker | The only practical free route to CMYK and PDF/X. AGPL means do NOT bundle into our served product. Run it locally on the owner's PC or let the printer do the conversion in their RIP/Acrobat Preflight | M (desktop script) | High licence risk if bundled | USE LATER as an offline owner-run script, never shipped |
| qpdf | Structural PDF tool (linearise, merge, encrypt) | Apache-2.0 | Native binary, WASM ports exist | Node/desktop | Not needed; pdf-lib covers merge | S | Low | SKIP |
| mupdf.js (`mupdf` npm, WASM) | Render, edit, convert PDF; strong | AGPL-3.0 or commercial | About 10 MB WASM | Browser, Node | Licence same issue as Ghostscript | M | High licence | SKIP |
| pdf.js (`pdfjs-dist` 6.5.438, Apache-2.0) | Render PDF pages to canvas | Apache-2.0 | 38 MB unpacked, worker about 1 MB gz | Browser | Useful for a "preview the actual print PDF" proof page and for a DPI/font check (it can list fonts). Not for generation | S | Low | USE LATER (proof preview) |

### PDF/X, CMYK, ICC reality check
- PDF/X-1a and PDF/X-4 conformance cannot be produced by any pure-JS library with confidence (needs OutputIntent, ICC profile embed, colour conversion, all fonts embedded, no transparency for X-1a). Honest options: Acrobat Preflight at the printer, Ghostscript offline, or Affinity Publisher export (Affinity supports PDF/X-1a/X-3/X-4 export; from knowledge).
- Ask the printer: accepted PDF flavour, bleed (usually 3 mm), colour space (RGB acceptable? which profile, often FOGRA39 or sRGB), max file size.
- Practical compromise: ship "Print PDF" = Chromium PDF at trim+bleed with crop marks added by pdf-lib, fonts embedded (Chromium embeds subsets automatically), images at 300 dpi guarded by a DPI check. Document honestly as "RGB, printer converts".
- lcms-wasm (1.0.5, MIT, 578 KB unpacked) can convert image pixels sRGB to CMYK using an ICC profile in browser/Worker, but PDF generators we use will not write CMYK images from it without lower-level pdf-lib work. Skip unless the printer demands CMYK.

---

## B. Typography and text flow

| Item | What | Licence / version | Size | Where | Fit | Effort | Risk | Verdict |
|---|---|---|---|---|---|---|---|---|
| CSS `hyphens: auto` + `lang` | Browser hyphenation, dictionaries built in (Chromium has them for en; Afrikaans/German support varies, from knowledge) | Standard | 0 | Browser; not in headless Chromium unless dictionaries present (risk) | Free, test in CF Browser Rendering output | S | Medium: server Chromium may not hyphenate | USE NOW, verify |
| Hyphenopoly (6.1.0, MIT) | Pattern-based hyphenation in browser; also Node API; inserts soft hyphens | MIT | 3 MB for all languages; load only en/af/de patterns, about 10-30 KB each (from knowledge) | Browser, Node, Worker (Node API, from knowledge) | Best fix for consistent hyphenation both on screen and in server PDF; load patterns for English, Afrikaans, German | S | Low | USE NOW |
| hyphen (1.14.1, ISC) | Same patterns, Node-oriented | ISC | 9 MB | Node/Worker, browser | Alternative to Hyphenopoly; larger | S | Low | SKIP (Hyphenopoly smaller) |
| hypher (0.2.5, BSD-3) | Tiny hyphenator, old | BSD | tiny | Any | Fine fallback, unmaintained | S | Low | SKIP |
| Knuth-Plass in JS (`tex-linebreak`, from knowledge, not verified in registry) | Optimal paragraph line breaking, less rivers/loose lines than CSS greedy | MIT | small | Browser/Node | Would need our own renderer to place each line (canvas/SVG or absolutely positioned spans). Chromium already supports `text-wrap: pretty` which approximates better breaks, and `text-wrap: balance` for headings | L | High | USE NOW the CSS (`text-wrap: pretty/balance`), STUDY the JS |
| @chenglou/pretext (1.0.0, MIT, published 14 Oct 2026) | Pure JS multiline text measurement and line breaking without DOM reflow; returns lines and widths; variable-width layouts (text flowing around shapes); renders to DOM/Canvas/SVG. No automatic hyphenation (you insert soft hyphens first). Needs a Canvas 2D context (browser; Worker needs an OffscreenCanvas polyfill) | MIT (from registry) | 1 MB unpacked, small runtime (from knowledge) | Browser; Node/Worker with polyfill. Source: https://github.com/chenglou/pretext | This is the right primitive for linked text frames, "will it fit" overflow detection without DOM thrash, and text wrapping around images (variable width per line). Pairs with Hyphenopoly | M | Medium: version 1.0 just released; its measurement can differ from print Chromium by sub-pixel | USE LATER (linked frames and fit checks) |
| Linked text frames / text across frames | CSS multi-column `column-fill`, CSS Regions (dead; removed from Chromium), `shape-outside` for wraps, manual measure-and-split | Standard / custom | 0 | Browser | Real flow = measure paragraphs (pretext) and split lines into the next frame. Our own code, but small once pretext is in. Fallback: CSS columns within a single frame for magazines and text books | M | Medium | USE LATER |
| OpenType features, kerning, ligatures | CSS `font-feature-settings`, `font-kerning`, `font-variant-ligatures`, `font-variant-numeric` (oldstyle/lining/tabular), `font-optical-sizing`; works if the font has the features. Chromium PDF output keeps them | Standard | 0 | Browser and server Chromium | Free; expose as per-publication "type style" presets | S | Low | USE NOW |
| Variable fonts | One woff2 file covers weights (and optical size/width); smaller than several static files | OFL fonts | Often 40-150 KB woff2 per axis set | All | Fewer requests on slow connections; Chromium embeds the instance in PDFs (instancing quirks exist with some variable fonts in PDF, from knowledge, test) | S | Low-medium | USE NOW |
| fontkit (3.0.0, MIT) | Parse fonts, glyph metrics, shaping (basic), subsetting | MIT | 1 MB | Browser, Node, Worker | Needed only for a custom PDF writer; not for ours | S | Low | STUDY |
| opentype.js (2.0.0, MIT) | Read/write OpenType fonts, glyph paths, text to SVG path | MIT | 3.6 MB | Browser, Node | Useful for outlined display titles (curved or warped headings) and kids' book lettering; limited shaping | S | Low | USE LATER |
| harfbuzzjs (1.6.4, MIT) | HarfBuzz shaping in WASM (proper complex scripts, ligatures) | MIT | 1.3 MB unpacked | Browser, Node, Worker | We do not need it while Chromium does shaping | M | Low | SKIP |
| Fontsource + Google Fonts self-hosting | `@fontsource/<family>` or `@fontsource-variable/<family>` npm packages: self-hosted woff2, per-subset (latin only), no Google request at runtime (privacy and speed). All OFL or Apache | OFL-1.1 (packages MIT) | Latin variable subset typically 20-120 KB | Browser/Worker static assets | Self-host, subset to latin and latin-ext, preload only the 2 fonts used on page 1. Works offline for print path too | S | Low | USE NOW |

### Font families (all OFL-1.1 unless noted; verify each on fonts.google.com before use, from knowledge)

- Magazine display (high contrast, editorial): Playfair Display, DM Serif Display, Fraunces (variable, "wonk" axis, soft optical sizing), Bodoni Moda, Cormorant Garamond, Abril Fatface (heavy). Sans partners: Inter, Work Sans, Montserrat, Syne, Space Grotesk, Archivo (variable width).
- Magazine/body text: Source Serif 4 (variable, optical size), Newsreader (variable, optical size), Libre Franklin.
- Photo book (quiet, lets pictures lead): Jost, Lato, Raleway, Cormorant, Playfair, Libre Caslon Text; script accents sparingly: Great Vibes, Allura, Pinyon Script (check for lack of diacritics for Afrikaans/Oshiwambo names: ensure latin-ext coverage).
- Professional text book: EB Garamond (OFL, excellent, variable), Crimson Pro (variable), Literata (variable, designed for long reading, optical size), Source Serif 4, Libre Baskerville, Merriweather; headings Source Sans 3, IBM Plex Sans, Lato. Code or maths: IBM Plex Mono, JetBrains Mono. Use true italics and small caps (EB Garamond has them).
- Children's book: Andika (SIL, OFL, designed for beginner readers, single-storey a and g), Lexend (reading fluency), Atkinson Hyperlegible (OFL; braille institute, built for low vision), Comic Neue, Nunito, Baloo 2, Fredoka, Patrick Hand, Schoolbell, Short Stack, Gaegu, Sniglet, Chewy, Mali, Quicksand. Check that handwriting fonts have latin-ext for Namibian names.
- Accessibility fonts: Atkinson Hyperlegible (Next), Lexend, Andika, and OpenDyslexic (OFL-ish; the open-dyslexic project uses Bitstream Vera licence variant, check). Evidence for dyslexia-specific fonts is weak; offer larger size and spacing instead.
- Licence note: OFL allows embedding in PDF and use inside a paid product, but forbids selling the font file by itself; the font name may not be reused on a modified version. Avoid fonts marked non-commercial from font-aggregator sites (dafont, 1001fonts); use only Google Fonts, Fontshare (Indian Type Foundry free licence, commercial OK, check each), Velvetyne, League of Moveable Type, Collletttivo.

---

## C. Editing and canvas

Current stack already has: studio document model, CSS/React renderer. The question is what to add for direct manipulation.

| Item | What | Licence / version | Size | Where | Fit | Effort | Risk | Verdict |
|---|---|---|---|---|---|---|---|---|
| Moveable (`moveable` 0.53.0, MIT) + Selecto | Drag, resize, rotate, snap guidelines, group selection on ordinary DOM elements | MIT | 2.4 MB unpacked; about 60 KB gz (from knowledge); React wrapper `react-moveable` | Browser | Perfect: we render with DOM/CSS, Moveable layers handles over it. Snapping to margins/guides is built in. Selecto for marquee select | S to M | Low | USE NOW (if the studio does not already have handles) |
| dnd-kit (`@dnd-kit/core` 6.3.1, MIT) | Accessible drag and drop for lists, reordering pages, dragging photos into frames | MIT | about 15 KB gz (from knowledge) | Browser | Page strip reorder, photo tray to frame drop. Note `@dnd-kit/react` new rewrite is in progress (from knowledge) | S | Low | USE NOW for page strip and tray |
| Konva (10.11.0, MIT) | 2D canvas scene graph with React binding (`react-konva`) | MIT | 2 MB unpacked, about 55 KB gz | Browser | Needs a second render path (canvas) whose text rendering differs from CSS; PDF output from canvas is raster | M | Medium: dual renderer | SKIP (DOM + Moveable instead) |
| Fabric.js (7.4.0, MIT) | Canvas editor with objects, filters, SVG import/export | MIT | 22 MB unpacked, large | Browser | Same dual-render problem; text editing in canvas is weak for typesetting | M | Medium | SKIP |
| PixiJS (8.23.0, MIT) | WebGL 2D engine | MIT | 80 MB unpacked | Browser | Overkill; only for animated kids pages | L | High | SKIP |
| tldraw (5.6.2) | Whiteboard SDK | "SEE LICENSE": tldraw licence needs a paid commercial licence for production use (from knowledge) | 15 MB | Browser | Not suited to typesetting; licence cost | L | High licence | SKIP |
| Lexical (0.53.0, MIT) | Meta's extensible rich text editor, small core | MIT | about 25 KB gz core (from knowledge) | Browser | Good for in-frame text editing; React-first | M | Medium (still 0.x) | USE LATER (alternative to TipTap) |
| TipTap (`@tiptap/core` 3.35.1, MIT core; some extensions paid) + ProseMirror | Rich text with schema, marks (bold, italic, small caps), footnote nodes, import/export JSON | MIT core | ProseMirror about 100-150 KB gz with TipTap (from knowledge) | Browser; ProseMirror also runs headless in Node/Worker for validation | Strongest option for text book manuscript editing (headings, footnotes, lists, tracked structure), stores as JSON we map to our model. Cloud/collab extensions are paid; core is free | M | Medium: schema design | USE LATER (text book) |
| Yjs (13.6.33, MIT) | CRDT for realtime collaboration (needs a provider such as y-websocket or Cloudflare Durable Objects) | MIT | about 25 KB gz | Browser, Worker/Durable Object | Co-editing a family memory book is a real use case but the owner has not asked; complexity high | L | High | SKIP for now; STUDY y-durableobjects later |

---

## D. Images

| Item | What | Licence / version | Size | Where | Fit | Effort | Risk | Verdict |
|---|---|---|---|---|---|---|---|---|
| sharp | libvips for Node, fastest | Apache-2.0 (libvips LGPL) | native binaries | Node only, NOT Workers | We do not run Node servers on CF. Skip | - | - | SKIP |
| wasm-vips (0.0.19, MIT, published 29 Sep 2026) | libvips compiled to WASM: resize, crop, convert, ICC transforms | MIT (libvips LGPL-2.1+, dynamic WASM use is generally ok, get legal view) | 13 MB unpacked, WASM about 5 MB gz (from knowledge) | Browser (needs cross-origin isolation for threads, from knowledge); Worker too large | Too heavy for slow connections; use only in an optional "pro" path | M | Medium-high | SKIP |
| Browser-native: `createImageBitmap` + `OffscreenCanvas` + `canvas.toBlob('image/webp'/'jpeg')` | Resize and compress photos before upload | Standard | 0 | Browser | Best for slow connections: shrink 12 MP phone photos to about 2400 px long edge before upload (enough for A4 at 300 dpi: 2480 x 3508). Cuts upload from 5 MB to 0.5-1 MB | S | Low | USE NOW |
| Squoosh codecs (`@jsquash/webp` 1.5.0, `@jsquash/avif`, `@jsquash/mozjpeg`, Apache-2.0) | WASM codecs, better compression than the canvas encoder | Apache-2.0 | 100-900 KB per codec lazily loaded | Browser, Workers (WASM allowed) | Marginal gain over canvas encoders; use MozJPEG only if upload size still too big | S | Low | USE LATER |
| Cloudflare Images / Image Resizing | `/cdn-cgi/image/width=...,format=auto/` transforms with caching; Images plan has free allowance (5,000 unique transformations/month on free, from knowledge, re-check) | Service | 0 | Cloudflare edge | Perfect: serve small thumbnails for editor, full for print. Requires zone with Images enabled and source images in R2 or reachable URL. Fits our hosting | S | Low-medium: quotas and pricing | USE NOW (if site is on a CF zone) |
| smartcrop.js (2.0.5, MIT) | Content-aware crop suggestions | MIT | 30 KB | Browser, Node | Auto-fit a photo into a frame with focus on interesting region; cheap and local | S | Low | USE NOW |
| Face detection: MediaPipe Tasks Vision (Apache-2.0, WASM + 200 KB model) vs face-api.js (MIT, unmaintained) | Detect faces so crops never cut heads and text avoids faces | Apache-2.0 | About 4-5 MB WASM+model lazy load | Browser | Great for memory books (people photos). Lazy-load only when the user opens auto-crop. Combine with smartcrop via a boost region | M | Medium (size, 3rd party CDN model) | USE LATER |
| Upscaling | Browser: Upscaler.js with ESRGAN-tiny models (MIT, TF.js, heavy). API: Replicate/fal.ai Real-ESRGAN around cents per image, Cloudflare Workers AI has no mainstream upscaler (from knowledge) | various | 5-30 MB models | Browser or API | A "low resolution" warning plus optional API upscale button is more honest than a slow browser model | M | Medium | USE LATER as API |
| Background removal | `@imgly/background-removal` 1.7.0 (licence: AGPL for open-source, commercial licence for products; "SEE LICENSE") runs in browser with a ~40 MB model; alternative `@huggingface/transformers` with RMBG-1.4 (check licence: non-commercial for RMBG-1.4, RMBG-2 CC BY-NC) | restrictive | 40+ MB | Browser | Too heavy for slow connections and licences unfriendly. Canva MCP has `remove-background` tool (Canva) | M | High | SKIP; or via paid API per image later |
| EXIF: exifr (7.1.3, MIT) | Parse orientation, date, GPS, camera | MIT | 10-40 KB gz depending on build | Browser, Node, Worker | Auto-rotate; sort photos by date; strip GPS before publishing (privacy) | S | Low | USE NOW |
| HEIC: heic2any (0.0.4, MIT, old) / libheif-js (1.23.5, LGPL-3.0) | Decode iPhone HEIC to JPEG in browser | MIT / LGPL | 2.7 MB / 9 MB | Browser (WASM) | Many iPhones in Namibia upload HEIC when sharing from Photos app (usually auto-converted to JPEG by iOS). Lazy-load only when a .heic file is picked. heic2any is simpler; LGPL for libheif-js acceptable if linked as separate lazy chunk | S | Low-medium | USE LATER |
| lcms-wasm (1.0.5, MIT) | ICC colour conversion (sRGB to CMYK, rendering intents) | MIT | 578 KB | Browser, Worker | Only if the printer needs CMYK; also the soft-proof preview ("what will this look like in print") | M | Medium | STUDY |
| DPI check | Plain arithmetic: effective dpi = pixel width / (frame width in inches); warn below 200, error below 150. No library needed | - | 0 | Everywhere | A "print quality" badge on every photo frame is the single best photo-book safety feature | S | Low | USE NOW (own code) |

---

## E. Layout intelligence

| Item | What | Licence / version | Size | Where | Fit | Effort | Risk | Verdict |
|---|---|---|---|---|---|---|---|---|
| justified-layout (4.1.0, ISC) | Flickr's justified rows algorithm: given aspect ratios and a width, returns boxes | ISC | 55 KB unpacked, tiny | Any | Perfect for photo-book "collage" pages and gallery pages; also the algorithm to auto-fill a spread with N photos | S | Low | USE NOW |
| Masonry (CSS `grid-template-rows: masonry` is not yet shipping widely; or `react-masonry-css`) | Column waterfall | MIT | tiny | Browser | For web gallery, not print pages | S | Low | SKIP for print |
| Photo grouping | Own code: group by EXIF timestamp gaps (events), then pick template by count and orientation (e.g. 1 landscape = full bleed; 2 portrait = side by side; 5 = 1 hero + 4). Optionally cluster by face/scene with MediaPipe embeddings | Own | 0 | Browser | This is the "Auto layout" feature of Blurb/Shutterfly; achievable with 15-20 hand-designed templates plus rules | M | Medium: taste | USE NOW (templates) / LATER (smart) |
| Template interchange formats | IDML (zip of XML; InDesign) , SVG (open), Scribus SLA (XML), PDF import | Open specs / Adobe spec | - | - | Import of IDML/SLA is realistic only for a narrow subset (frames, text, images) and a large effort. Export to SVG per page is cheap (our renderer is DOM/CSS; use a DOM to SVG route with `foreignObject` poorly supported in Affinity). Export IDML is feasible for simple pages (text frames + image frames + master pages) using an IDML builder (L) | IDML export L, SVG export M, any import L | High | STUDY; do not import. Consider SVG export per page later |

---

## F. Desktop and SaaS tools: honest comparison

| Tool | What it does that we do not | Realistic to copy / integrate / export |
|---|---|---|
| Adobe InDesign | True linked text frames, master pages, paragraph/character styles, baseline grid, CMYK, spot colours, PDF/X export, IDML, footnotes, TOC, data merge, preflight | Copy: paragraph styles, master pages, baseline grid (CSS can approximate), preflight panel (DPI, missing fonts, overflow text, margins). Export: IDML (L). Partner: designer finishes in InDesign. Subscription ~US$23+/month; not for owner |
| Affinity (Designer/Publisher/Photo, now free with Canva account since late 2025; from knowledge, re-check) | Full DTP incl. PDF/X-1a/X-3/X-4 export, CMYK, bleed, linked frames, IDML import/PDF import | Best "finish in" partner: import SVG/PDF from us, tweak, export PDF/X. Cheap/free, so recommend to printer-ready customers who want polish. Export per-page SVG or a layered PDF |
| Scribus (GPL, free) | Open DTP, CMYK, PDF/X-3, spot colours, SLA format, linked frames | Free finishing tool; imports SVG and PDF (limited). Learning curve steep; owner non-technical. STUDY SLA only |
| QuarkXPress | InDesign competitor; strong for print shops | Skip (cost, no benefit) |
| Canva | Templates (huge), easy drag/drop, stock library, Canva Print, brand kit, AI image tools, Magic Design; PDF export includes crop marks and bleed with CMYK (PDF Print) on paid | Cannot embed; use as reference for UX (templates and simplicity). MCP in this environment lets Claude create designs, but not for end-customers. Not a partner for our print flow unless customer already uses Canva: accept their PDF upload as a "bring your own" path (cheap!) |
| Blurb BookWright / Blurb | Free layout app with print-on-demand across countries, ISBN, bookstores | Reference for templates and flow. Shipping to Namibia is costly and slow; keep local printer. Could offer "export for Blurb" PDF later |
| Vellum (Mac only, paid) | Beautiful automatic ebook and print interior from a manuscript: chapter styles, drop caps, ornaments, scene breaks | Copy the idea: a handful of book "styles" (chapter opener, drop cap, ornamental break) applied to a manuscript. Best model for our text book path |
| Issuu / Flipsnack / Joomag | Host PDF as flipbook, analytics, embed, subscription; Flipsnack and Joomag add interactive hotspots | We already have StPageFlip preview. Publishing flipbook = host our own page flip with the exported PDF or images; free tier of Issuu is limited (re-check). Not needed; our own flip link is the product |
| Lulu print API | Print-on-demand with API, various trim sizes, ISBN | Do not use for Namibia delivery; use their specs for cover/spine calculators. Use their PDF spec page as a checklist model |
| Mixbook / Shutterfly | Photo-book consumer editors with huge template libraries and auto-fill | Reference for photo-book flow: auto-fill, themes, "layouts" picker per page, text overlays. Nothing to integrate |
| mammoth.js (1.13.0, BSD-2-Clause, 1.6 MB unpacked) | Converts .docx to clean semantic HTML (headings, bold, lists, images, footnotes with options); maps Word styles to our paragraph styles | USE NOW for text book manuscript import. Browser and Node; Worker fine for server-side import. Google Docs: user downloads .docx first (no direct API unless Google Docs API with OAuth, deferred) |
| `@matbee/libreoffice-converter` | LibreOffice in WASM | 253 MB: SKIP |

---

## G. Children's book specifics

- Speech bubbles: build as SVG shapes (rounded rect + tail path) with CSS `shape-outside` and `text-wrap: balance`. Tail pointing is a draggable handle (Moveable). Existing libraries are tiny or abandoned; our own is S/M. USE NOW.
- Text-on-picture legibility: auto-check contrast over the image area behind the text frame (sample canvas pixels, compute WCAG contrast; if under 4.5:1, suggest a semi-transparent scrim, text shadow, or move frame to the quietest area). smartcrop-like saliency picks the quiet region. S/M. USE LATER.
- Read-aloud highlighting: wrap words in spans, highlight by time. With Web Speech API (`speechSynthesis`), the `boundary` event gives word offsets (works on desktop Chrome, unreliable on Android/iOS; voices vary, African English voices poor and no Oshiwambo/Otjiherero voice). With recorded narration (MP3 or Opus), use a per-word timestamp JSON; generate timestamps with forced alignment (e.g. aeneas, Whisper word timestamps) offline. Verdict: Recorded narration plus timestamps is the reliable, high-quality route (family voices are the emotional point of a memory book); Web Speech as a low-effort demo only. Audio on slow connections: Opus 24-32 kbps mono is about 200 KB/min. Effort M. USE LATER.
- Audio narration in the PDF is not possible for print; in flipbook yes.
- AI illustration services and licences (from knowledge, re-check each terms page before sale; terms change):
  - Gemini image generation (the owner's tool): Google's terms for generated images let users use outputs commercially subject to the Gemini API / Gemini App terms and prohibited use policy; images carry SynthID invisible watermark. Safe consistency of characters across pages is the weak point (use reference images, fixed style prompt, and keep seed/character sheet).
  - Midjourney, DALL-E/GPT-image, Adobe Firefly (commercially safe training claim), Ideogram, Leonardo, Recraft: all allow commercial use on paid plans in general; Midjourney free tier is non-commercial.
  - Copyright: purely AI-generated images have weak or no copyright protection in many jurisdictions (e.g. US Copyright Office guidance); customers should be told in Terms. Namibia has no specific rule (from knowledge, re-check with a lawyer).
  - Cost: API price per image is a few US cents (Gemini image models roughly US$0.04 per image; from knowledge); free-tier quotas change often.
  - Integration idea: do NOT build a generator into the product yet. Let the user upload images they made with Gemini. Add a "character sheet" tip and an "AI-generated" attribution toggle.

---

## H. Free design assets (licence allowing commercial use in a paid product)

Always keep a record of source + licence for each asset in a `docs/asset-licences.csv`.

- Fonts: Google Fonts (OFL/Apache), Fontsource packages, Fontshare (free commercial), League of Moveable Type, Velvetyne. Avoid "free for personal use" fonts.
- Illustrations: unDraw (custom licence, free commercial, cannot be sold as asset pack), Open Peeps / Humaaans (CC0, Pablo Stanley), Storyset (free with attribution, paid without), Freepik/Flaticon (attribution unless paid, risky), OpenMoji (CC BY-SA 4.0, share-alike on the artwork), Blush (mixed), Openclipart (CC0 mostly; archive restored; check each), Kenney.nl (CC0 game art incl. kid-friendly shapes), Wikimedia Commons (check per file: CC0/CC BY ok with attribution), Smithsonian Open Access and the Rijksmuseum, Met Museum Open Access (CC0, great vintage prints for magazine and memory-book styles), Biodiversity Heritage Library (public domain plates), Namibia-relevant: Wikimedia Commons African wildlife and landscapes; Unsplash/Pexels/Pixabay photos (own licences, commercial OK, no resale of images alone; note Unsplash licence disallows compiling images as a competing service).
- Textures and paper backgrounds: Subtle Patterns (CC BY-SA, check), Transparent Textures (CC BY-SA 3.0 sourced patterns), Texture Labs, ambientCG (CC0, PBR textures), Poly Haven (CC0 textures and HDRIs), Unsplash texture photos, Pexels paper textures, Lost and Taken (CC0 free textures; note site may be inactive), Hero Patterns (CC BY 4.0, SVG patterns). Prefer SVG or small JPEG at 1000 px to keep weight low; do not use heavy 4k textures.
- Icons: Lucide (ISC), Phosphor (MIT), Tabler Icons (MIT), Heroicons (MIT), Material Symbols (Apache-2.0), Font Awesome Free (icons CC BY 4.0, attribution required). Ornaments/dingbats: Google Fonts "Noto Sans Symbols" (OFL), "Playfair Display" ornaments, Adobe-style ornament sets under CC0 on Openclipart.
- Frames and borders: SVG corner ornaments from Openclipart (CC0) and Met Open Access scans.
- Colour palettes: coolors.co (user-generated, no copyright issue for palettes) and Adobe Color are only idea sources. Do not copy a paid brand palette.

---

## RECOMMENDED SHORTLIST (build order, max 10)

| # | Item | Effort | Risk | Unlocks |
|---|---|---|---|---|
| 1 | Ask the printer for specs, then add CSS @page trim+bleed size, safe-zone guides, `text-wrap: pretty/balance`, OpenType features to print.tsx | S | Low | All four: correct size, bleed, better typography; decides how much of A is needed |
| 2 | Browser-side photo prep: createImageBitmap resize to about 2400 px + EXIF orientation (exifr) + DPI badge (own code) | S | Low | Photo book, magazine, kids: fast uploads on slow lines, no blurry prints |
| 3 | Fontsource self-hosted variable fonts (curated 12-16 families: Fraunces, Playfair, Source Serif 4, EB Garamond, Literata, Andika, Lexend, Atkinson Hyperlegible, Nunito, Inter) with latin-ext subsets | S | Low | All four: identity per publication type; embeds cleanly in PDF |
| 4 | Hyphenopoly (en, af, de patterns, lazy) | S | Low | Text book and magazine: justified text without rivers |
| 5 | `@cantoo/pdf-lib` post-processor: set Trim/Bleed boxes, add crop marks, build spreads/imposition (or print-ready single pages) | M | Low | All four: proper printer PDF |
| 6 | Cloudflare Browser Rendering PDF endpoint (`@cloudflare/puppeteer`) behind an "Export print PDF" button, with the print route as source | M | Medium (Worker limits, free 10 min/day) | All four: consistent, embedded-font vector PDF without user "Save as PDF" |
| 7 | justified-layout + 15-20 photo templates + smartcrop.js (+ later face detection) | M | Low-medium | Photo book and magazine: auto layout of dozens of photos |
| 8 | Moveable + Selecto + dnd-kit in the studio (if not already) | S-M | Low | All four: direct manipulation, snapping to margins, page reorder |
| 9 | mammoth.js manuscript import mapped to paragraph styles (+ later TipTap for editing, Paged.js for footnotes/TOC) | M | Medium | Text book: bring a Word manuscript in, get chapters and styles |
| 10 | Children's pack: speech bubbles (SVG), contrast scrim check, recorded narration with word-timestamp read-aloud in the flipbook | M | Medium | Children's book: the differentiator vs Mixbook/Blurb |

Order rationale: 1-4 are free and quick and improve everything; 5-6 deliver the printer-ready PDF; 7-10 deliver the type-specific value.

## NOT-DOING list

- Konva, Fabric.js, PixiJS: second render path with raster PDF output; our DOM + Moveable is simpler and prints as vector.
- tldraw: licence cost and whiteboard model.
- jsPDF, PDFKit, pdfmake: duplicate renderers, poor typography or rasterised text.
- Ghostscript WASM, mupdf.js, Vivliostyle, `@imgly/background-removal`: AGPL/commercial licences; do not ship inside the product. Ghostscript may be used offline by a human.
- wasm-vips, harfbuzzjs, libheif-js eager loading, lcms-wasm now: size on slow connections for little gain.
- Yjs real-time collaboration: complexity and no owner request.
- IDML or SLA import: huge effort for a partial result; export of SVG/PDF to Affinity is the cheaper path.
- Web Speech API as the main narration: unreliable on mobile, no local-language voices.
- Built-in AI image generator: keep Gemini outside; accept uploads.
- Puppeteer self-hosted, WeasyPrint: no server to run them.
- Typst (for now): a second layout language; revisit only if text-book quality fails.

## TOP 5 RISKS

1. Licence: AGPL/commercial components (Ghostscript, mupdf, Vivliostyle, imgly, tldraw) look free but would force source disclosure or fees if bundled. Also font and asset licences: use OFL and CC0 only; keep a licence register. Also the "AI-generated image" copyright status.
2. Size on slow connections: pdf-lib (~400 KB), Paged.js (~150 KB), MediaPipe (~5 MB), WASM codecs; every heavy item must be lazy-loaded behind the feature that uses it and measured with the Vite visualizer; keep first load under about 300 KB gz of JS plus 2 font files.
3. Worker compatibility: many tools (sharp, Puppeteer, Ghostscript, WeasyPrint) cannot run on Workers; Browser Rendering has quotas (free 10 min/day) and Worker CPU/time and 10 MB (compressed, paid) script limits; large books with many images may time out; need a queue or per-chapter rendering. Re-test any WASM before relying on it.
4. Maintenance: pdf-lib (last release May 2022) and Paged.js (Oct 2024) are slow-moving; heic2any, face-api and hypher are near-dormant; pretext is brand new (1.0.0, Oct 2026). Pin versions, prefer forks (`@cantoo/pdf-lib`), and wrap each behind a thin adapter so we can swap.
5. Complexity and parity drift: running two layout engines (browser preview vs server Chromium vs any custom line breaker) causes pages to reflow differently in print. Mitigation: one renderer (our React/CSS), same fonts bundle in preview and PDF, a visual proof via pdf.js, and a printer-approved test print before launch. Also the unresolved CMYK/PDF-X question: confirm with the printer early to avoid building the wrong thing.

## Sources

- npm registry data, 28 Nov 2026: https://registry.npmjs.org/ (pdf-lib, pdfkit, pdfmake, jspdf, @react-pdf/renderer, pagedjs, @myriaddreamin/typst.ts, @cloudflare/puppeteer, hyphenopoly, hypher, hyphen, @chenglou/pretext, fontkit, opentype.js, harfbuzzjs, konva, fabric, pixi.js, tldraw, moveable, @dnd-kit/core, lexical, @tiptap/core, yjs, wasm-vips, smartcrop, heic2any, libheif-js, lcms-wasm, justified-layout, mammoth, @jsquash/webp, pdfjs-dist, @imgly/background-removal, @vivliostyle/core, exifr, @cantoo/pdf-lib)
- Cloudflare Browser Rendering pricing: https://developers.cloudflare.com/browser-rendering/platform/pricing/
- pretext: https://github.com/chenglou/pretext
- Items labelled "from knowledge" were not re-verified live in this pass (WebFetch of npmjs.com returned 403; time-boxed). Re-check Chromium `@page` support, Affinity pricing, Gemini image terms, Cloudflare Images quotas, and each font's OFL status before committing money or customer promises.
