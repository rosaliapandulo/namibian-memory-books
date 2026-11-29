# Print contract

The print contract is the one list of rules a printed book must follow. The numbers live in `src/lib/print/contract.ts` and nowhere else. The checks live in `src/lib/print/issues.ts`. Two test files guard it (the invariants run over every trim): `src/lib/print/print-contract.test.ts` (every rule with exact numbers) and `src/lib/print/contract-invariants.test.ts` (every template and every sample book, at both sizes).

Nothing here is confirmed by the printer yet. `PRINT_CONTRACT.unconfirmed` is `true` and stays true until the printer has agreed every value below. The values are a common standard: 3 mm bleed, a safe zone inside the trim, PDF/X-4 style files.

## Values (all unconfirmed)

| Value | Today | Where |
| --- | --- | --- |
| Bleed (extra picture beyond the trim, each side) | 3 mm | `bleedMm` (a test keeps it equal to `DEFAULT_BLEED_MM` in print-spec.ts) |
| Safe margin (text stays this far inside the trim) | 5 mm | `safeMarginMm` |
| Picture sharpness: warn below | 150 dpi | `dpi.warnBelow` |
| Picture sharpness: block level for a full-page photo below | 100 dpi | `dpi.blockBelow` |
| Ideal sharpness (a note, nothing is flagged) | 300 dpi | `dpi.ideal` |
| A picture counts as full page from | 80 percent of the page area | `fullPageAreaShare` |
| Smallest readable text | 7 pt | `minTextPt` |
| Smallest text in a children's book | 14 pt | `childrenMinTextPt` (test: `src/lib/print/kids-text-size.test.ts`) |
| Spine too thin for wording below | 6 mm | `minSpineTextMm` |
| Trim sizes | 200 x 200, 300 x 300, 150 x 150, 148 x 210 (A5 portrait), 210 x 148 (A5 landscape) mm | `trims` (rows built from `src/lib/book/trims.ts`) |
| Page counts | Photo books 20 to 100 in steps of 10; children's books 12, 16, 24 or 32 | `trims[].pageCounts` per kind (from `PAGE_COUNTS` in trims.ts) |
| Paper | 0.13 mm per leaf (two pages), 150 gsm silk assumed | `paper` |
| Spine width | pages / 2 x 0.13 mm + board allowance (hardcover 3 mm, softcover 0) | `spineWidthMm()` |
| Cover wrap (hardcover) | 15 mm each side plus the bleed | `coverWrapMm`, `coverWrapSize()` |
| Fonts | self-hosted only, from the font library | `fonts` |
| Colour | RGB (sRGB) sent to the printer, no CMYK | `colour` |
| File type | PDF/X-4 style, built last | `file` |

Worked examples: a 20 page hardcover has a 4.3 mm spine and a flat cover of 440.3 x 236 mm (20 cm book). A 100 page softcover 30 cm book has a 6.5 mm spine and a flat cover of 612.5 x 306 mm. A 12 page hardcover 15 cm book has a 3.8 mm spine and a flat cover of 339.8 x 186 mm. A 16 page hardcover A5 portrait has a 4 mm spine and a flat cover of 336 x 246 mm. A 32 page softcover A5 landscape has a 2.1 mm spine and a flat cover of 428.1 x 154 mm. A print sheet is the trim plus the bleed on each side: A5 landscape with 3 mm bleed is 216 x 154 mm.

### What the printer must confirm

1. Bleed (3 mm) and safe margin (5 mm).
2. Minimum sharpness: warn at 150 dpi, block level at 100 dpi, and whether 300 dpi is required.
3. Trim sizes, and which page counts are accepted for each.
4. Paper weight and leaf thickness, the hardcover board allowance and the wrap width. These decide the spine width.
5. Whether the cover is one file (back, spine, front) or separate files, and whether the interior is one file.
6. RGB or CMYK, and whether PDF/X-4 is wanted.
7. Whether text on a spine under 6 mm is acceptable.

## The rules

Severity is `info` (good to know), `warn` (will probably look wrong) or `block` (will certainly print wrong). The customer can still order with a block, after ticking that they understand (see `docs/features/preflight-warnings/README.md`).

| Rule | Level | Meaning |
| --- | --- | --- |
| photo-low-resolution | warn, or block for a full-page photo below 100 dpi | Pixels used per inch of the placed photo, using the real frame size, the crop zoom and the bleed on edges that touch the trim |
| sample-picture | block | A sample picture (id s1, s2 ...) is still placed. Sample pictures are never printed, so the space prints empty |
| text-outside-trim | block | Text or a caption box reaches past the trim (rotation counted). Excused for an item marked `bleed` |
| text-outside-safe | warn | Text closer than 5 mm to the trim. Excused for an item marked `bleed` |
| item-outside-safe | info | Clip art closer than 5 mm to the trim |
| border-near-edge | warn | A page border closer than 5 mm to the trim |
| text-too-small | warn | Text under 7 pt in print |
| kids-text-too-small | warn | Text under 14 pt in a children's book (captions and text boxes). Used instead of text-too-small in that kind of book |
| caption-clipped | warn | An estimate says the words do not fit the box |
| empty-page | warn | A page with no photo, words or items |
| empty-photo-space | info | A photo space left empty on a page that has other content |
| page-count | info | Page count is off the steps, so blank pages are added at the end |
| too-many-pages | block | More pages than the printer takes |
| missing-cover-photo | warn | Front cover has no photo (not for the Minimal style) |
| spine-too-thin | info | The spine is under 6 mm and has wording |
| page-number-near-edge | info | Page numbers sit 3.4 mm from the edge on a 20 cm book (the renderer draws them 1.7 percent from the bottom) |

## How a new feature stays inside the contract

1. Build the feature, then run `src/lib/print/contract-invariants.test.ts`. It builds every template and sample book and fails on any block level problem (except the two documented exceptions in the test file).
2. If a new item can be placed near the edge, give it the `bleed` flag only when it is meant to run off the page, such as a colour band or a full-page picture.
3. If the feature adds a new kind of thing that prints (a text frame, a column, a spread picture), add it to `listPhotoPlacements` or to `checkItem` and add a unit test with exact numbers in `print-contract.test.ts`.
4. Never copy a print number into another file. Import from `contract.ts`.
5. The spread model is being rebuilt (roadmap A4). The rules are written against the current single page model; a spread rule changes the geometry in `src/lib/print/geometry.ts` only.

## How to add a trim

Add one row to `TRIMS` in `src/lib/book/trims.ts` (id, name, width and height in mm, orientation, kinds allowed) and add the id to the `TrimId` type. The contract row, the print sheet size, the page aspect in the editor and the pre-flight checks all read that row, so nothing else changes in the code. Then add the id to the `SIZES` list in `contract-invariants.test.ts` (with the kind it is checked as), add the row to the trims test and a spine and wrap example to `print-contract.test.ts`, give the size a catalogue row in `catalog.ts` (no price: the admin sets it in Prices), and check `layoutFitProblems` (see `page-shape.test.tsx`) to see whether a layout must be left out for the new shape. Page counts are per kind in `PAGE_COUNTS`, not per trim.

## What the invariants found in the existing templates

With 120 photos of 4500 x 3000 px placed, no template has a block level problem at either size. They did show warnings: long captions in the children's story book (10 pages), the school yearbook (5), the family cookbook (9), the portrait gallery (5) and the travel magazine (1); an empty page in the travel magazine and the portrait gallery; and page numbers closer to the edge than the safe margin on every template that has them (the renderer places them 1.7 percent from the bottom, 3.4 mm on a 20 cm book). The sample books use website pictures about 1264 px wide, so 8 full-page pictures are below 100 dpi: they are never ordered, which is why the test allows that one case.

## Known limits

- The caption and text box fit check is an estimate (an average letter is about half the font size wide). It can be wrong by a line either way.
- Cover title, subtitle and dedication are drawn by style sheets and are not checked for position or size.
- Photo edges that sit between 0 and 5 mm from the trim are not flagged.
- The photo pixel size must be passed in. The editor reads it from the loaded picture (see `src/lib/photos/use-photo-sizes.ts`).

The print-ready PDF (interior, cover, job ticket) reads these numbers: see `docs/print-pdf.md`.
