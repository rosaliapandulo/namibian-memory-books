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

## Known limits
- Nothing in this list is built except the items named as already built.
- Assumptions still to prove (from the ideas note): the printer accepts a standard PDF with 3 mm bleed in RGB; free tools are enough for linked text frames; a picture across the fold can be added without breaking the flip book and print; fonts and hyphenation stay small enough.

## Open questions
- May the 12 to 16 free font files be downloaded from Google Fonts (OFL licence) into the project?
- Will the printer accept RGB PDF with 3 mm bleed? Send one sample file early.

## Changelog
- 2026-11-28: spreads built (`src/lib/book/spread.ts`, `src/components/book/SpreadEditor.tsx`, tests `src/lib/book/spread.test.ts`, `src/components/book/spread-render.test.tsx`).
- 2026-11-28: folder written as planned from `docs/ideas/publication-capabilities.md`.
