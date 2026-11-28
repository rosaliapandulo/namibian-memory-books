# Publication: children's book (phase B)

## Name and one-line job
Publication: children's book (phase B): lets customers make a picture-led children's book in four trim sizes with 12, 16, 24 or 32 pages.

## Status
planned. Second in the owner's build order, after phase A.

## Owner decision
2026-11-28: the order of phases is in `docs/ideas/publication-capabilities.md`. The sizes and page counts were decided on the same day: A5 portrait, A5 landscape, large square 30 x 30 cm and small square 15 x 15 cm, with 12, 16, 24 and 32 pages. The sizes and counts are written in the build request for this folder; the ideas note itself still lists the trims as an open question.

## Who uses it and where
Customers in the product pages, theme picker and editor. A "Children's story book" design is part of the template line-up (see template-lineup-17).

## How it works
Planned scope:
1. Page sizes and page counts: generalise the square-only model to portrait and landscape trims, and to the four counts. Today the catalogue knows `square-20`, `square-30`, `landscape-a4` and `portrait-a4`, the editor orders only squares, the print code knows only 200 and 300 mm squares, and `MIN_PAGES` is 20 with steps of 10, so 12, 16, 24 and 32 do not fit yet. The print contract tests must pass for every size.
2. Friendly reading fonts (Lexend, Atkinson Hyperlegible, a rounded face), large text on a colour panel, speech bubbles, and a legibility check for text on a picture.
3. A kids clip art and sticker set. AI illustration pages are supplied by the owner, not built in.
4. Read-aloud later: recorded narration with word timing, not the browser voice.

## Key files
Existing files this work will change:
- `src/lib/catalog.ts`: sizes, page limits and prices.
- `src/lib/book/print-spec.ts`: trim sizes.
- `src/lib/book/cloud-save.ts`: which sizes the editor can order and the printed page count.
- `src/lib/book/layouts.ts`: layouts for portrait and landscape pages.
- `src/lib/book/studio.ts`: the document model.
- `src/lib/pricing/pricing-model.ts`: price lines per size and page count.
- `src/routes/product.$slug.tsx`: the size picker.
- `docs/ideas/publication-capabilities.md`: the plan.
New files are not named yet (to be created).

## Data and API
The design JSON needs a page aspect and a page count outside the 20 to 100 step rule. Prices per size and per page count must be entered by the admin (no placeholders). No new routes expected.

## Design rules that apply
`docs/design-language.md` section 3 (body text never below 16 px on inputs), section 6 (clip art style) and section 7 (accessibility; plain, friendly wording).

## Tests
To be created, first: print contract tests per size and page count, catalogue tests for the new sizes, layout tests for portrait and landscape slots. Existing: `src/lib/book/print-spec.test.ts` and `src/lib/book/layouts.test.ts` need extending.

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
- Nothing is built. The print partner's real sizes, binding and minimum page counts are unknown.
- Read-aloud narration is out of scope for the first version.

## Open questions
- Does the print partner print and bind 12 and 16 page books in these sizes, and with which binding?
- What are the prices for each size and page count?

## Changelog
- 2026-11-28: folder written as planned.
