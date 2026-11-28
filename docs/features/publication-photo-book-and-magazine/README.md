# Publication: photo book and magazine (phase A)

## Name and one-line job
Publication: photo book and magazine (phase A): lets customers make a magazine-quality photo book in the editor with free tools, with better fonts, photo preparation, auto layout, spreads, magazine text tools and hyphenation.

## Status
planned. First in the owner's build order. Some pieces already exist (see below).

## Owner decision
2026-11-28 (`docs/ideas/publication-capabilities.md`): build order is 1 photo book and magazine, 2 children's book, 3 text book, 4 print-ready PDF last, so nothing added earlier can break the print rules. Customers make books in the editor, with an optional paid "we finish it for you" (see finishing-service). Free tools only, no paid Cloudflare plan. The printer is flexible, so design to a common standard (PDF/X-4 style, 3 mm bleed) and mark every print value as unconfirmed. The print contract tests are written first (see print-contract-and-pdf).

## Who uses it and where
Customers in the editor (`/create`), plus the sample books on `/sample-book`.

## How it works
Planned scope, in the order of the ideas note:
1. Self-hosted fonts, 12 to 16 free families, with real bold weights (see fonts-library).
2. Photo preparation: correct orientation, smart crop, a resolution badge on every photo (see preflight-warnings).
3. Auto layout: justified and templated photo pages, 15 to 20 page templates.
4. Spreads: a picture across the fold and a spread editing view. This is the largest model change; today pages are single squares and the flip book only pairs them.
5. Magazine tools: linked text frames and columns, masthead, cover lines, kicker, pull quote, drop cap, running head and folio, contents page.
6. Hyphenation for English, Afrikaans and German, with widow and orphan control.
7. Direct manipulation (move, resize, rotate handles) and drag reorder of pages.

Spreads are built (2026-11-28): see `docs/spread-model.md`.

Already built and not to be rebuilt: drop cap, page numbers, text over a photo with a scrim, a page border and background, photo frames with move, resize and rotate handles, autofill, tap-to-move reorder, and three sample magazines (`docs/sample-book-gaps.md`).

## Key files
Existing files this work will extend:
- `src/lib/book/studio.ts`: the document model.
- `src/lib/book/types.ts`: page and item types.
- `src/lib/book/layouts.ts`: the layout registry.
- `src/components/book/StudioBook.tsx`: the shared renderer.
- `src/components/book/BookStudio.tsx`: the editor.
- `src/lib/book/page-extras.ts`: page numbers.
- `docs/ideas/publication-capabilities.md`: the plan and assumptions.
- `docs/publication-gaps.md` and `docs/publication-libraries.md`: gap and library research.
New files are not named yet (to be created).

## Data and API
No new storage planned beyond extending the design JSON (kept backward compatible: every new field optional, as the existing items are). No new routes.

## Design rules that apply
`docs/design-language.md` section 3 (type), section 5 (editor panels, handles with 44 px hit area), section 9 (do not change the book renderer, layout registry, print sheets or saved draft shape without a migration).

## Tests
Written first, before the code (to be created): print contract tests that every addition must keep passing, model tests for spreads, text frames and hyphenation, and renderer tests. Existing tests that must stay green are listed in editor-studio.

## How to verify
Acceptance checks (to run when built):
1. Add a landscape and a portrait photo. Must be visible: both upright, with a resolution badge, and a warning when the photo is too small for its frame.
2. Press auto layout with 12 photos. Must be visible: pages filled with a mix of the 15 to 20 templates, no empty frames.
3. Place a picture across the fold in the spread view. Must be visible: one picture continuing over both pages in the editor, the flip book and the print file.
4. Type a long text into a two column frame that continues in a second frame. Must be visible: the text flows, words hyphenated, no single widow line.
5. Run the print contract tests. They must pass.
6. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Fonts, hyphenation dictionaries and photo preparation load on demand (by language where possible) so slow connections are not penalised; measure bytes on first load. Everything must keep the print contract passing.

## A2b Photo preparation (built)
- `src/lib/photos/prepare.ts`: reads the EXIF turn note with exifr (loaded only when a photo is read), gives the TRUE width and height (swapped for turns 5 to 8) and whether the browser already turned the picture. A one-time tiny test picture shows that Chrome turns pictures itself, so nothing is rotated twice. `use-photo-sizes.ts` now has one path: it reads the file through `prepare.ts` (the picture URL is only a fallback), and `loadPhotoSizes` gives the layout code the same sizes the quality badges use.
- `src/lib/photos/smart-crop.ts`: smartcrop (loaded on demand) on a copy of at most 256 px, remembered per photo and frame shape, abortable. It returns the existing crop format ({ x, y, zoom: 1 }); frame size and zoom never change. "Fit the best part" button in the crop panel; a photo placed into a slot whose shape is very different gets a first-time best part as its own Undo step.

## A3 Auto layout (built)
- `src/lib/book/auto-layout.ts`: pure, deterministic. Keeps the owner order, splits photos into pages of 1 to 6, 9 or 12, and picks a layout per page from photo shapes: crop over 35 percent and pictures below the print contract resolution cost a lot, portraits prefer portrait slots. Pages of 5, 6, 9 or 12 may use justified-layout rows (frame overrides with the registry margin of 6 and gap of 3 percent) when they crop less.
- `src/lib/book/auto-arrange.ts` and `src/components/book/ArrangePanel.tsx`: Autofill and Re-arrange all photos now show a short summary first ("Arrange 20 photos onto 5 pages? You can undo this.", with a one-time hint), then make one change (one Undo). Empty pages are given a suited layout (their words, colours and clip art stay; a page with words gets a layout with a caption area), partly filled pages only get their empty spots filled, extra pages are added two at a time up to MAX_PAGES. The older `autofillStudio` in `studio.ts` is kept (its tests still pass) but the editor no longer calls it.

## A5 Magazine text tools (built)
- Text frames: a text item with a `frame` field (style preset, 1 to 3 columns, "story continues in" link, justified, vertical alignment). Pure flow in `src/lib/typography/flow.ts`, book chains in `book-flow.ts`, ten style presets as data in `styles.ts` (masthead, cover line, kicker, headline, standfirst, body, pull quote, caption, running head, folio). Text panel section "Magazine" (`MagazineSection.tsx`): style, Add a text frame, Frame across both pages, columns, width and height, story, link to the next frame, overflow note. A red "Text does not fit" badge on a full frame in the editor.
- One renderer (`FlowedFrame.tsx`) for the editor, thumbnails, flip book, Reorganize and print sheets, so the lines are the same everywhere (renderer test). Details and limits: `docs/typography.md`.
- Not built: contents page, drop cap in frames, runaround.

## A6 Hyphenation and typography (built)
- `hyphenate.ts`: hyphenopoly loaded on demand for English, Afrikaans and German, with a no-hyphenation fallback; "Text language" setting stored as `design.language` (default English). `smart.ts`: curly quotes, dashes and ellipsis, applied only when typing in a magazine frame ends. Not built: widow and orphan control.
- Tests: `flow.test.ts`, `book-flow.test.ts`, `styles.test.ts`, `frame-ops.test.ts`, `hyphenate.test.ts`, `smart.test.ts`, `src/components/book/text-frame-render.test.tsx`.

## Known limits
- Auto layout and smart crop work on page photos only (not the cover photo or free photo items). Orientation is read for JPEG; a browser that does not turn pictures itself gets corrected sizes but the pixels are not rotated (none of the current browsers needs this). Smart crop runs on the main thread (about 256 px, short). Valid print page counts are still 20 to 100 in tens: the order flow handles padding, Arrange only keeps pages even.
- Nothing in this list is built except the items named as already built.
- Assumptions still to prove (from the ideas note): the printer accepts a standard PDF with 3 mm bleed in RGB; free tools are enough for linked text frames; a picture across the fold can be added without breaking the flip book and print; fonts and hyphenation stay small enough.

## Open questions
- May the 12 to 16 free font files be downloaded from Google Fonts (OFL licence) into the project?
- Will the printer accept RGB PDF with 3 mm bleed? Send one sample file early.

## Changelog
- 2026-11-28: A5 magazine text frames and A6 hyphenation and typography built (`docs/typography.md`).
- 2026-11-28: A2b photo preparation and A3 auto layout built (files above; tests prepare, smart-crop, auto-layout, auto-arrange).
- 2026-11-28: spreads built (`src/lib/book/spread.ts`, `src/components/book/SpreadEditor.tsx`, tests `src/lib/book/spread.test.ts`, `src/components/book/spread-render.test.tsx`).
- 2026-11-28: folder written as planned from `docs/ideas/publication-capabilities.md`.
