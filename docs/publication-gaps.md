# Publication gaps: what a real publisher would miss

Read-only audit, 28 Nov 2026. Four publishing scenarios tested against the studio as it is in the code. Nothing was run in a browser, so "could not verify" marks anything that needs the running app. Line numbers are from the files as read today; where I did not capture a line number I name the file only.

Short names: `studio.ts`, `types.ts`, `layouts.ts`, `print-spec.ts`, `photos.ts`, `design-templates.ts`, `page-extras.ts`, `flip-pages.ts` are in `src/lib/book/` (except `photos.ts` and `catalog.ts`, which are in `src/lib/`). Renderers: `src/components/book/StudioBook.tsx`, `PrintSheets.tsx`, `FlipBook.tsx`. Print page: `src/routes/print.tsx`.

Existing docs already admit some gaps: `docs/sample-book-gaps.md` (cross-binding spread "deferred, not built", line 50; text shadow and curved text deferred, line 39; background image deferred, line 45), `docs/editor-upgrade-design.md` (page shapes section 3.8, "after printer specs"), `docs/tech-debt-audit.md` TD-018 (print file is a browser Save as PDF, line 69), `docs/emails-and-print-files.md` (assumed spec).

Rating: yes / partial / no. Severity is for that scenario: blocker (cannot make that kind of book), major (makes it poor), minor (polish).

## 0. The model every scenario runs into

- A book is `StudioDesign` (`studio.ts:51-66`): front cover, back cover, and an array of single pages. A page has `layoutId`, photo `slots`, ONE caption string `text` with one `CaptionStyle`, an optional `textRect`, `background`, `border` and free `items` (`types.ts:60-76`).
- Free items (`CoverItem`, `studio.ts:523-551`) are `text`, `photo` or `decoration` boxes in percent geometry. Text items have size, colour, 4 fonts, italic, weight 300-800, letter spacing, line height, valign, drop cap and a scrim fill. No text flow between boxes, no shared styles, no columns.
- 46 layout ids (`types.ts:7-22`, `layouts.ts:17-105`), all percent rectangles inside a 6% margin on a square page. Only layout "full" is edge to edge (`layouts.ts:18`).
- Sizes: only `square-20` (200 mm) and `square-30` (300 mm) (`print-spec.ts:11`, `cloud-save.ts:13`, `StudioDesign.sizeId` `studio.ts:57`). The shop catalogue also lists landscape-a4 and portrait-a4 (`catalog.ts:4,45-62`) and two occasions suggest them (`occasions.ts:28,64`), but the studio cannot make them. That is a listing versus studio mismatch.
- Page count: 20 to 100 in steps of 10 (`catalog.ts:27-32,145-160`; `STARTER_PAGE_COUNT = 20` `studio.ts:735`; `AUTOFILL_MAX_PAGES = 100` `studio.ts:730`).
- Pages are single pages. The flip book pairs them for display and adds one blank before the back cover for odd counts (`flip-pages.ts:9-15`). Nothing in the model crosses the gutter.

## 1. Scenario: high-end magazine

| Capability | Have? | Evidence | Severity | Smallest general fix |
| --- | --- | --- | --- | --- |
| Multi-column text flow across frames | no | One `text` string per page (`types.ts:63`); text items are independent boxes with `overflow-hidden` (`StudioBook.tsx:110`); no threading or `column-count` anywhere in `src` | blocker | `flowId` and `flowOrder` on text items; first box renders the story, measures overflow, continues in the next. Start with CSS `columns` per box |
| Masthead and cover lines | partial | Cover style "editorial" and free cover text items exist (`studio.ts:14-21,523`); fixed title/subtitle/date/dedication block (`styles.css:338-341`); the sample magazine templates fake it with items | major | Cover presets that place several text items (masthead, three cover lines, issue date); no engine change |
| Pull quotes | partial | `quote-photo` layout (`layouts.ts:76`); italic and size on text items; no quote mark, rule or hanging punctuation | minor | "Pull quote" item preset (large italic, rules, hanging mark) |
| Kickers, bylines, running heads | partial | `letterSpacing` and `weight` (`studio.ts:535-541`) can fake a kicker; no `text-transform`, no small caps; no running head repeated on every page | major | `textTransform` and `smallCaps` on text items; `runningHead` book setting drawn like page numbers (`page-extras.ts:6-15`) |
| Folios (page numbers) | yes | `PageNumberSettings` (`studio.ts:44-50`), `pageNumberFor` (`page-extras.ts:6`), drawn at `StudioBook.tsx:217`; outside or centre, 3 styles, skip first and full-bleed | minor | Section name beside the number |
| Sidebars and boxouts | partial | Text item `fill` scrim (`studio.ts:543`) acts as a box; no padding, border or radius; `rect` decoration (`COVER_DECORATIONS` `studio.ts:489`) | minor | `padding`, `border`, `radius` on text items |
| Full-bleed photos | partial | Layout "full" (`layouts.ts:18`) and items with `bleed: true` (`studio.ts:548`); but print enlarges the whole sheet instead of extending the picture (section 6, F1) | major | Real bleed: draw at trim size, extend edge photos into the bleed area |
| Cross-spread photos | no | Not built (`sample-book-gaps.md:50`); pages are independent (`types.ts:60`) | blocker | `spread` object: one photo crop split into halves across pages n and n+1 (clip-path offsets) |
| Tight typography (kerning, ligatures, small caps) | partial | Browser defaults only; no `font-feature-settings`, `font-kerning`, `text-rendering` rules found in `src` (searched); Cormorant supports ligatures and small caps but nothing turns them on | major | `font-kerning: normal; font-variant-ligatures: common-ligatures` on the page renderer; a small-caps flag per item |
| Hyphenation and justification | no | `CaptionAlign` is left, center, right only (`types.ts:50`); no `hyphens` rule found | major | Add `justify` to `CaptionAlign`, with `hyphens: auto` and `lang` on the page element |
| Widows and orphans | no | No `orphans`, `widows` or `text-wrap: pretty` found | minor | `text-wrap: pretty` on page text, `balance` on headings (one line of CSS) |
| Grid and baseline grid | no | Fixed 6% margin (`layouts.ts:15-16`); `snap.ts` (42 lines) snaps items, grid details could not verify; no column or baseline guides | major | Optional guide overlay (margins, N columns, baseline step) with snap; stored as a book setting |
| Advertisement-style pages | partial | Full-page photo, text over it, clip art, background colour (`types.ts:67`); no QR or barcode, no price box | minor | Ad presets as page templates (data only) |
| Contents page | no | No generation; "title-page" and "full-text" layouts are manual (`layouts.ts:104-105`) | major | `contents` item auto-listing pages flagged as titles |
| Photo credits and captions | partial | One caption per page (`types.ts:63`); a caption per photo only via extra text items; no credit field | major | Per-slot `caption` and `credit` drawn at the photo edge |
| Spreads (designing a pair) | no | Single page canvas; spread only appears in navigation (`BookStudio.tsx:157,247-251`); flip view is read-only (`docs/flip-book.md`) | blocker | A spread canvas (two pages and a gutter guide) as an editing view |

## 2. Scenario: a nice photo book

| Capability | Have? | Evidence | Severity | Smallest general fix |
| --- | --- | --- | --- | --- |
| Layout variety | yes | 46 layouts in 11 categories (`layouts.ts:3,17-105`); free frames with rotation and layers (`types.ts:41-45`) | minor | More layouts are data-only entries |
| Spreads across the gutter | no | `sample-book-gaps.md:50` | major | Spread photo (as above) |
| Captions | partial | One per page; 4 fonts, 3 sizes, 6 colours (`types.ts:47-58`) | major | Per-slot caption |
| Photo treatments | partial | 10 borders and shapes (`photo-borders.ts:7-18`); no filters (mono, sepia), no shadow, no brightness; could not verify any CSS filter in the editor | major | `filter` preset on `Slot`; the PDF path must render it too (F5) |
| Album-style pages (corners, tape, labels) | partial | Polaroid border (`photo-borders.ts:11`), frame clip art (`FrameClipart.tsx`) | minor | Corner and tape items as clip art |
| Layflat binding | no | `binding: "hardcover" or "softcover"` only (`studio.ts:53`); no gutter-safe zone | major | `layflat` binding option (needs printer to offer it; could not verify) |
| Covers and spine | partial | Front and back editors, 5 cover styles, spine text and colour (`studio.ts:14-21`, `SpineEditor.tsx:7-13`); spine is preview only, width unknown (`print-spec.ts:44-48`); print sheets are separate squares (`PrintSheets.tsx`) | blocker | Cover wrap file with spine from a page-count table (section 6, F3) |
| Image quality warnings | partial | `isLowRes`, 150 dpi rule (`photos.ts:8-13,127-130`); no `.tsx` caller found (searched), so I could not verify the warning shows; previews are made at max 1400 px (`photos.ts:36`) | major | Per-slot dpi at placed size, badge on the slot and a pre-order list |
| Auto layout and smart crop | partial | `autofillStudio` (`studio.ts:703-727`): 1 to 4 photos per page, 3 rhythms, layout by count only (`studio.ts:683`), no orientation awareness; crop is focal point plus zoom (`types.ts:24-30`), no face detection (could not verify) | major | Pick the layout by photo orientation; optional face-aware focal point |
| Page templates | yes | Whole-book templates (`design-templates.ts`, `template-data.ts:53-104`), `LayoutLibrary.tsx`, 3 sample books | minor | None |
| Dedication page | partial | Cover dedication field (`styles.css:341`); interior only via "text" or "title-page" layouts | minor | Page presets: dedication, title, copyright, blank |
| Text legible on photos | yes | `fill` scrim, `readable-colour.ts` | minor | None |
| Clip art and stickers | yes | 16 clip art modules, search and categories (`studio.ts:146-516`) | minor | None for adults |
| Page background images | partial | Colour only (`types.ts:67`); image deferred (`sample-book-gaps.md:45`) | minor | `backgroundImage` on a page |

## 3. Scenario: a professional text book (memoir, family history, cookbook)

| Capability | Have? | Evidence | Severity | Smallest general fix |
| --- | --- | --- | --- | --- |
| Chapters and sections | no | No section concept in `StudioDesign` (`studio.ts:51-66`) | blocker | `sections: {title, startPage}[]` and a chapter-opener layout |
| Running text over many pages | no | Page text is one caption; "full-text" layout is one box (`layouts.ts:105`); overflow is clipped silently (`StudioBook.tsx:110`) | blocker | A Story object auto-paginated over a run of text pages; minimum: warn when text is clipped |
| Heading hierarchy | no | Only size and font per item | major | Named styles (next row) |
| Paragraph and character styles | no | Styling is per item (`studio.ts:535-541`) and per page caption (`types.ts:53-58`); nothing shared | blocker | `styles: Record<name, TextStyle>` on the design; items reference a style id |
| Rich text (bold or italic words, lists) | no | `text` is a plain string with `whitespace-pre-line` (`StudioBook.tsx:110`); italic applies to the whole box | blocker | Tiny inline markup (`*italic*`, `**bold**`, `- ` lists) parsed at render |
| Footnotes | no | No `footnote` anywhere in `src` (searched) | major | Superscript marker plus a footnote block on the same page, manual first |
| Contents generated | no | None | major | From `sections` and heading-styled items |
| Index | no | None | minor | Manual "names index" page now; automatic later |
| Page numbers | yes | `pageNumberFor` (`page-extras.ts:6`) | minor | Roman numerals for front matter |
| Widows, orphans, hyphenation, justification | no | See scenario 1 | major | Same CSS fixes |
| Drop caps | yes | `dropCap` (`studio.ts:546`, `StudioBook.tsx:59-61`), fixed 3.3em float | minor | Choice of 2 or 3 lines |
| ISBN and copyright page | no | No ISBN field, no barcode, no copyright preset | major | Copyright page template; EAN-13 barcode box on the back cover (the ISBN belongs to the author) |
| Front and back matter | partial | Title page and text layouts (`layouts.ts:104-105`); no roman numbering, no blank-verso control | major | Page type tags (front, body, back) feeding numbering |
| Import from Word or Google Docs | no | Only photo import exists (`docs/photo-import-research.md`, `phone-upload-relay.md`) | blocker | Paste or `.docx`/`.txt` upload that becomes a Story (needs the Story object); bundle cost of a docx reader could not verify |
| PDF/X print readiness | no | Browser print to PDF (`print.tsx`, TD-018 `tech-debt-audit.md:69`); no PDF/X, no page boxes | blocker | Server PDF export (section 6) |
| CMYK and colour profile | no | Colours are CSS oklch/sRGB (`design-templates.ts:69`); no ICC anywhere (searched `icc`, `cmyk`); `emails-and-print-files.md:28` lists profile as unknown | major | Ask the printer; convert at export; warn about out-of-gamut colours |
| Fonts embedded | partial | Fonts load from the Google CDN at print time (`__root.tsx:76-81`), we hold no font files; browser Save as PDF normally embeds what it used, not verified in a produced PDF | major | Self-host the files and wait for `document.fonts.ready` before printing |
| Fonts suited to long text | partial | Cormorant Garamond is a display serif, thin at small sizes; Jost sans is usable (section 7) | major | Add a text serif (Source Serif 4, Literata or Lora) |
| Recipe features (lists, tables, steps) | partial | `multi-story` and `memory-details` layouts (`layouts.ts:102-103`); no tables, numbered lists or tick boxes | major | List markup and a two-column text layout |

## 4. Scenario: a children's book

| Capability | Have? | Evidence | Severity | Smallest general fix |
| --- | --- | --- | --- | --- |
| Large text on pictures | yes | Text items with any `size` in cqw and a scrim (`studio.ts:543`, `StudioBook.tsx:109-110`) | minor | Named size presets (Big, Bigger) |
| Read-aloud layouts | partial | `one-story`, `full-caption` (`layouts.ts:22,74`); no one-line-per-page presets, no audio | major | Children's layout pack (picture 70% and large text, text band over picture) |
| Rhymes (line breaks, stanza spacing) | yes | `whitespace-pre-line` (`StudioBook.tsx:110`), `lineHeight` (`studio.ts:541`) | minor | None |
| Big friendly fonts | partial | Only Caveat and Dancing Script as casual choices (`__root.tsx:80`); Dancing Script is hard for early readers | major | Add rounded faces (Baloo 2, Fredoka, Andika) |
| Accessibility fonts (Lexend, Atkinson Hyperlegible, OpenDyslexic) | no | None loaded (`__root.tsx:80`, no `@font-face` in `styles.css`); Lexend and Atkinson are on Google Fonts, OpenDyslexic is not (bundle its open-licence file) | major | Make `CaptionFont` an open registry (`types.ts:47` is a closed union of 4) |
| Text on a coloured panel | partial | `fill` colour, opacity, gradient (`studio.ts:543`); no padding or radius | minor | `padding` and `radius` |
| Speech bubbles | no | Not in `COVER_DECORATIONS` (`studio.ts:489`) or in the clip art names I read; individual SVGs could not all verify | major | Speech and thought bubble decorations with an adjustable tail and text inside |
| Character illustration pages | partial | ~16 themed clip art packs (`studio.ts:146-516`), mostly simple icons; wildlife stickers (`WildlifeStickers.tsx`); no consistent character in poses | major | Character packs (one character, 6 poses) |
| Picture across the fold | no | See scenario 1 | blocker | Spread photo |
| 12, 16, 24, 32 page books | no | `MIN_PAGES = 20`, step 10 (`catalog.ts:27-29`); studio pads to 20 empty pages (`studio.ts:735-743`) | blocker | Per-product page table (printer must confirm) |
| Portrait and landscape trims | no | `sizeId` is two squares (`studio.ts:57`; `cloud-save.ts:13`); A4 sizes exist in `catalog.ts:45-62` but not in the studio; layouts assume 1:1 (`layouts.ts:6-11`); `TRIM_MM` is one number per size (`print-spec.ts:11`) | blocker | `format` with aspect (`editor-upgrade-design.md` 3.8), per-aspect layout rects, width and height in `print-spec` |
| Colour and illustration styles | partial | Palettes per template; line-art, watercolour, sticker clip art styles (`StyleLineArt.tsx`, `StyleWatercolours.tsx`, `StyleStickers.tsx`) | minor | None |
| Sticker library for kids | partial | Baby, birthday, family, friends, wildlife packs exist; no letters, numbers, reward stickers or kids' animals | minor | New data packs |
| AI-illustrated pages | no | AI only used for sample photos (`public/samples/CREDITS.md`, `docs/image-prompts.md`); no in-studio generation. Customers can upload their own illustrations as photos | major | Treat as an upload path now; in-studio AI later |
| Board-book safety margins | no | Fixed 6% (`layouts.ts:15`); `COVER_SAFE` 5-95 percent (`studio.ts:553`), not mm and not per product | minor | Safe area per product in mm, drawn as a guide |

## 5. The 15 gaps that appear in three or more scenarios

M = magazine, P = photo book, B = professional book, C = children. Ordered by leverage (reach, then smallness of the fix).

| # | Gap | Scenarios | Cheapest first step |
| --- | --- | --- | --- |
| 1 | Server PDF export with embedded fonts, page boxes and colour | M P B C | Headless render on a server (section 6) |
| 2 | More and better fonts, as an open self-hosted registry | M P B C | Section 7 |
| 3 | Page presets (title, copyright, dedication, contents, blank verso) | M P B C | Data-only page presets |
| 4 | Per-photo captions and credits | M P B C | `caption`, `credit` on `Slot` |
| 5 | Real bleed (extend artwork, not scale it) | M P B C | F1 |
| 6 | Cover wrap with a spine-width table | M P B C | Table from the printer, F3 |
| 7 | Image quality at placed size (dpi per slot, originals kept) | M P B C | Per-slot dpi badge, F8 |
| 8 | Spreads and a picture across the fold | M P C | Spread photo split over pages n and n+1 |
| 9 | Typographic controls (justify, hyphens, kerning, small caps, widows) | M B C | Five CSS properties on the renderer |
| 10 | Paragraph and character styles | M B C | Style table on the design |
| 11 | Rich text in a box (bold, italic words, lists) | M B C | Tiny inline markup |
| 12 | Text flow and long text (threaded boxes or pagination, overflow warning) | M B C | Overflow warning first, Story object next |
| 13 | Non-square trims with per-format layouts | P B C | `format` plus aspect plus mm sizes |
| 14 | Flexible page counts (under 20, steps other than 10) | P B C | Per-product page table |
| 15 | Contents and section structure | M P B | `sections` list |

Close contenders (two scenarios): speech bubbles, padding and radius on text panels, photo filters, guides and baseline grid, Word import.

## 6. What in the print path would stop a real printer accepting a professional book

Evidence: `print-spec.ts` (56 lines), `print.tsx`, `PrintSheets.tsx`, `catalog.ts`, `photos.ts`.

| # | Issue | Evidence | Why a printer rejects or reprints | Smallest fix |
| --- | --- | --- | --- | --- |
| F1 | Bleed is faked by enlarging the artwork | `sheetSize` gives `scale = sheet/trim` (`print-spec.ts:27-32`); `PrintSheets.tsx` draws the page at the sheet size; the doc says "artwork scaled to fill the bleed" (`emails-and-print-files.md`) | Everything is enlarged 2 to 6 percent, so margins, page numbers and borders sit nearer the trim than designed, and no real picture exists beyond the trim | Draw at trim size inside a sheet of trim plus 2 x bleed; extend photos and backgrounds into the margin |
| F2 | Spec unconfirmed | `PRINT_SPEC_CONFIRMED = false` (`print-spec.ts:8`); bleed choices 0, 3, 5 (`print-spec.ts:15`) | Trim, bleed, file format and profile are guesses | Get the printer's written spec first |
| F3 | No spine width and no cover wrap | "The spine WIDTH is not here" (`print-spec.ts:44-48`); front and back printed as separate sheets (`PrintSheets.tsx`) | Covers are normally one sheet: back, spine, front (plus wrap for hardcover). Separate squares cannot be imposed | `spineWidthMm(pages, paper, binding)` table and a "cover" sheet kind in `printSequence` |
| F4 | Page count steps | 20 to 100 by 10 (`catalog.ts:27-32,157-159`); the print sequence adds no blank for odd counts (`print-spec.ts:36-38`) while the flip book does (`flip-pages.ts:9-15`) | Children's counts (12, 16, 24, 32) and counts above 100 are impossible; printers work in multiples of 2 or 4 | Per-product page table; assert an even count at export |
| F5 | Output is browser print to PDF | `window.print()` and instructions in `print.tsx`; TD-018 | Settings (margins, scale, background graphics) cannot be checked. A browser PDF has no TrimBox or BleedBox, no crop marks, no PDF/X identification. The produced PDF was not inspected (could not verify) | Server-side PDF with page boxes |
| F6 | Colour | oklch and sRGB CSS only; no profile or CMYK conversion (searched `icc`, `cmyk` in `src`, only Supabase types and strings matched) | PDF/X needs an output intent; vivid greens and blues shift in CMYK | Ask printer whether RGB with ICC is accepted; otherwise convert at export |
| F7 | Fonts | Google CDN link (`__root.tsx:76-81`); no font files in the repo | Printer needs embedded or outlined fonts; print depends on the visitor's network; weights not loaded are synthesised | Self-host, wait for `document.fonts.ready`, embed in the PDF |
| F8 | DPI check | `LOW_RES_PX = 1200`, 150 dpi for a full page (`photos.ts:9-13`); `isLowRes` used only in `.ts` files (searched); previews max 1400 px (`photos.ts:36`) | Printers expect 300 dpi (many accept 200 to 250). The check ignores how large a photo sits on the page. Whether full originals are used for print: the order path reads them from storage (`print.tsx` `loadFromOrder`), the draft path uses the stored blobs; I could not verify original size retention | dpi per slot = pixels / (slot width in inches); warn below 200, block below 150 |
| F9 | No preflight | `print.tsx` counts only empty slots and blank pages | No checks for clipped text, items outside the safe area, missing fonts, low dpi, odd page count, empty cover | A preflight list with warn and block levels before ordering |
| F10 | Signed URLs expire in an hour | `createSignedUrls(..., 3600)` in `print.tsx` | Large books may not finish loading (TD-018) | Longer expiry for admins, or a server job |
| F11 | Template sample photos | `stripSampleImages` in `PrintSheets.tsx` | Correct, but such pages print blank; only a status line warns | Make it a blocking preflight item |
| F12 | Cover materials | `COVERS` hard, soft, linen in `catalog.ts`; finish gloss or matte (`studio.ts:55`) | Linen "framed cover window" needs its own template and die line | Printer-dependent; could not verify |

### 6b. Page sizes and page counts the studio rejects

- Sizes: anything but 200 mm and 300 mm squares. `isPrintSize` falls back to `square-20` (`print-spec.ts:18,27-32`); `STUDIO_ORDER_SIZES` is two squares (`cloud-save.ts:13`). Rejected: A4 landscape (297 x 210) and portrait (210 x 297), A5, 6 x 9 in trade, 8 x 10 in, 8.5 x 11 in, 7 x 7 in, 8 x 8 in, mini squares. The shop catalogue lists the two A4 sizes (`catalog.ts:45-62`); what the order dialog does with them could not verify.
- Page counts: fewer than 20, more than 100 (`catalog.ts:27-28,149`), and any count not in 20, 30, ... 100, for example 24, 28, 32, 36 (`catalog.ts:157-159`). A 21-page book is rounded up to 30 (`catalog.ts:149-151`) and the extra pages are empty (`studio.ts:738`).
- Also absent: a cover-only or sides-based count, which some printers use.

## 7. What the fonts offer

Font files in the repo: none. `public/` holds `clipart`, `mockups`, `samples`, `sounds`, `vendor` (page-flip engine) and `favicon.ico`. No `.woff2` or `.ttf` and no `@font-face` rule in `src/styles.css` (searched). All text fonts come from one Google Fonts stylesheet linked in `src/routes/__root.tsx:76-81` with `display=swap`:

| Family | Role | CSS variable (`styles.css:17-20`) | Caption option (`types.ts:47`) | Weights loaded |
| --- | --- | --- | --- | --- |
| Cormorant Garamond | headings, "serif" captions | `--font-display` | `serif` | 400, 500, 600; italic 400, 500 |
| Jost | body text, UI, "sans" captions | `--font-sans` | `sans` | 300, 400, 500, 600; no italic |
| Dancing Script | script captions and titles | `--font-script` | `script` | 500, 600 |
| Caveat | handwritten captions | `--font-playful` | `playful` | 500, 600 |

Other facts:
- `styles.css:295` names "Google Sans" (admin UI), which is not loaded, so it falls back to Jost.
- Text items accept `weight` 300 to 800 (`studio.ts:537`) but no loaded family has 700 or 800, so the browser fakes bold, which prints poorly.
- No italic Jost, no bold Cormorant, no Dancing Script or Caveat below 500.
- The font choice is a closed union of four (`CaptionFont`, `types.ts:47`; maps at the top of `BookPage.tsx` and `ITEM_FONTS` `StudioBook.tsx:38`): adding a font touches the type, both maps and the pickers.
- Missing for the scenarios: a text serif (Source Serif 4, Literata), a heavy display face for mastheads (Playfair Display, Oswald), rounded child fonts (Baloo 2, Fredoka, Andika), reading-support fonts (Lexend, Atkinson Hyperlegible, OpenDyslexic). Coverage of Afrikaans, Oshiwambo and Otjiherero diacritics could not verify (Google Fonts normally serves the Latin Extended subset on demand through `unicode-range`).

## 8. Suggested order of work

1. Get the printer's written spec (F2) and set `PRINT_SPEC_CONFIRMED`.
2. Self-host fonts and make the font list an open registry; add the three accessibility fonts, a text serif and a heavy display face (section 7).
3. Typography CSS on the renderer and a clipped-text warning (gap 9, 12).
4. Per-slot dpi badge and preflight list (F8, F9).
5. Per-slot captions and credits; page presets (gaps 3, 4).
6. Per-product page-count table and children's presets (F4).
7. `format` with aspect after the printer confirms trims (gap 13).
8. Cover wrap and spine table (F3), then real bleed (F1).
9. Server PDF export with embedded fonts and page boxes (F5, F6).
10. Spreads and a picture across the fold, then styles, rich text and text flow for long books (the largest builds).
