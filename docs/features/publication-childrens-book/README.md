# Publication: children's book (phase B)

## Name and one-line job
Publication: children's book (phase B): lets customers make a picture-led children's book in four trim sizes with 12, 16, 24 or 32 pages.

## Status
building. B1 (page sizes and page counts) and B2 (kids text styles, text panels, speech bubbles, kids clip art) are done on 2026-11-28. B3 (read-aloud narration) is done on 2026-11-29; see `docs/narration.md`.

## Owner decision
2026-11-28: the order of phases is in `docs/ideas/publication-capabilities.md`. The sizes and page counts were decided on the same day: A5 portrait, A5 landscape, large square 30 x 30 cm and small square 15 x 15 cm, with 12, 16, 24 and 32 pages. The sizes and counts are written in the build request for this folder; the ideas note itself still lists the trims as an open question.

## Who uses it and where
Customers in the product pages, theme picker and editor. A "Children's story book" design is part of the template line-up (see template-lineup-17).

## How it works
Done (B1):
1. Page sizes and page counts. A trim is one row in `src/lib/book/trims.ts` (id, name, width and height in mm, orientation, kinds allowed). Five trims: `square-20`, `square-30`, `square-15` (15 x 15 cm), `a5-portrait` (14.8 x 21 cm), `a5-landscape` (21 x 14.8 cm). Page counts are data per kind: photo books 20 to 100 in tens, children's books 12, 16, 24 or 32. A design has `sizeId` (missing = `square-20`, so every older draft is unchanged) and `kind` (missing = photo book). Pages keep their percent geometry; the page aspect ratio comes from the trim (`src/components/book/page-shape.tsx`) and is used by the page and cover renderer, the flip book, print sheets with bleed, spreads, turned photo frames and the layout picker. The print contract builds one row per trim from the same data, so spine, cover wrap, bleed, sharpness and pre-flight work per trim. Layouts that would turn into slivers on a trim (four across on A5 portrait, four stacked on A5 landscape) are left out of the layout picker for that trim (`src/lib/book/layout-fit.ts`). Prices: the admin Prices panel has a row per size and kind; the new sizes have no placeholder price and stay empty (a quote) until the admin sets them. A children's book on a photo size has its own row (`square-20:children`).
Done (B2, see `docs/childrens-book.md`):
2. Six children's text styles (Nunito, Lexend, Patrick Hand, Atkinson Hyperlegible), text on a rounded colour panel, speech, thought and shout bubbles, and a 14 pt children's minimum with a pre-flight warning.
3. A Kids category of 24 clip art pieces. AI illustration pages are supplied by the owner, not built in.
Still planned:
4. Read-aloud later: recorded narration with word timing, not the browser voice.

## Key files
Done in B1: `src/lib/book/trims.ts`, `src/lib/book/layout-fit.ts`, `src/components/book/page-shape.tsx`, `src/components/book/TrimPicker.tsx`, `src/lib/print/contract.ts`, `src/lib/pricing/pricing-model.ts`.
Files B1 changed:
- `src/lib/catalog.ts`: sizes, page limits and prices.
- `src/lib/book/print-spec.ts`: trim sizes.
- `src/lib/book/cloud-save.ts`: which sizes the editor can order and the printed page count.
- `src/lib/book/layouts.ts`: layouts for portrait and landscape pages.
- `src/lib/book/studio.ts`: the document model.
- `src/lib/pricing/pricing-model.ts`: price lines per size and page count.
- `src/routes/product.$slug.tsx`: the size picker.
- `docs/ideas/publication-capabilities.md`: the plan.
Files B2 added: `src/lib/typography/kids-styles.ts`, `src/lib/typography/kids-ops.ts`, `src/lib/book/text-panel.ts`, `src/lib/book/bubble-geometry.ts`, `src/lib/book/kids-clipart.ts`, `src/components/book/TextBackdrop.tsx`, `src/components/book/KidsSection.tsx`, `src/components/book/KidsClipart.tsx`. Small edits in `styles.ts`, `book-flow.ts`, `studio.ts`, `template-data.ts`, `StudioBook.tsx`, `BookStudio.tsx`, `NamibiaClipart.tsx`, `issues.ts`, `preflight.ts`, `contract.ts`, `sample-book-new.ts`.

## Data and API
The design JSON needs a page aspect and a page count outside the 20 to 100 step rule. Prices per size and per page count must be entered by the admin (no placeholders). No new routes expected.

## Design rules that apply
`docs/design-language.md` section 3 (body text never below 16 px on inputs), section 6 (clip art style) and section 7 (accessibility; plain, friendly wording).

## Tests
B1: `src/lib/book/trims.test.ts`, `src/lib/book/trim-migration.test.ts` (old drafts stay square), `src/lib/book/trim-pages.test.ts`, `src/lib/catalog-trims.test.ts`, `src/lib/pricing/pricing-trims.test.ts`, `src/components/book/page-shape.test.tsx` (renderer aspect, print sheets, outlines, layout fit), `src/lib/print/print-contract.test.ts` and `src/lib/print/contract-invariants.test.ts` (every trim). B2: `src/lib/typography/kids-styles.test.ts`, `src/lib/book/text-panel.test.ts`, `src/lib/book/bubble-geometry.test.ts`, `src/components/book/kids-text-render.test.tsx`, `src/components/book/kids-clipart.test.tsx`, `src/lib/print/kids-text-size.test.ts`.

## How to verify
Acceptance checks (to run when built):
1. Open a product and choose A5 landscape, then 16 pages. Must be visible: the choice in the editor with landscape pages and 16 pages, and a price only if the admin entered one.
2. Repeat for A5 portrait, 30 x 30 and 15 x 15 with 12 and 32 pages. Must be visible: the right page shape and count each time.
3. Add large text on a colour panel over a picture. Must be visible: a warning when the text is hard to read.
4. Open the print file. Must be visible: sheets with the right trim and bleed for each size.
5. Run the print contract tests for every size. They must pass.
6. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Each new trim needs its own bleed, safe zone, spine rule (if the book has a spine) and minimum photo resolution in the print contract. Spine width for very thin books (12 pages) may not apply; the print partner must say.

## Known limits
- Every printer value for the new trims is unconfirmed (`PRINT_CONTRACT.unconfirmed`). The print partner's real sizes, binding and minimum page counts are unknown.
- Clip art and text boxes are kept 5 percent from each edge, which is a different distance in mm on each side of a landscape or portrait page.
- The A4 sizes in the catalogue are still not orderable from the editor.
- Read-aloud narration (B3): real microphone recording has not been tested by hand; word timing is even by characters ("Tap to time" is later); the audio stays in the browser and is not shared.
- A colour panel reaches 2.6 cqw past its text box, so it can come closer to the edge than the 5 percent box rule. The Magazine select does not list children's styles (it shows its first entry for a children's frame); use the Children section to change the style.

## Open questions
- Does the print partner print and bind 12 and 16 page books in these sizes, and with which binding?
- What are the prices for each size and page count?

## Changelog
- 2026-11-28: folder written as planned.
- 2026-11-28: B1 done (page sizes and page counts).
- 2026-11-28: B2 done (children's text styles, colour panel, bubbles, kids clip art, 14 pt minimum).
- 2026-11-29: B3 done (recorded read-aloud narration, Read to me in the preview, word marking).
