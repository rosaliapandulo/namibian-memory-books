# Print file page

## Name and one-line job
Print file page: shows a book at printed size, one sheet per page, so the owner or customer can print or save it as a PDF through the browser.

## Status
shipped as a browser print page with an assumed specification. It is not a print-ready PDF (see print-contract-and-pdf).

## Owner decision
Not recorded as a dated decision. The page was built for the "print-ready export" in `README.md`. On 2026-11-28 the owner decided that the true print PDF comes last, after the print contract tests (`docs/ideas/publication-capabilities.md`).

## Who uses it and where
Admins from the "Print file" link on each order item (`/print?order=ITEM_ID`), and customers or the owner from the draft being edited (`/print`). Not indexed by search engines.

## How it works
`/print` loads the design either from the order item snapshot (signed in) or from the local draft (preview mode and plain `/print`). It shows front cover, every interior page and back cover, each on a sheet of trim size plus bleed. The bleed can be None, 3 mm or 5 mm (3 mm by default); artwork is scaled to fill the bleed. A dashed red line on screen marks the trim. The visitor chooses Print and then Save as PDF with margins None, scale 100 percent and background graphics on. Sample pictures are stripped, empty photo spaces print as plain paper, and a warning counts empty spaces and blank pages. Page numbers and the spine text use the same code as the editor.

## Key files
- `src/routes/print.tsx`: the page.
- `src/components/book/PrintSheets.tsx`: the sheets.
- `src/lib/book/print-spec.ts`: trim sizes (200 and 300 mm square), bleed choices, sheet order, spine text, `PRINT_SPEC_CONFIRMED`.
- `src/lib/book/page-extras.ts`: page numbers shared with the editor.
- `src/components/admin/OrderDrawer.tsx`: where the admin link comes from.
- `src/components/book/PrintFilesPanel.tsx` and `src/lib/print/pdf/*`: the "Files for the printer" panel (interior PDF, cover PDF, job ticket). See `docs/print-pdf.md`.
- `docs/emails-and-print-files.md`: how to save the PDF.

## Data and API
Reads the order item `design_snapshot` from Supabase (admin) or the local draft in IndexedDB. No routes of its own.

## Design rules that apply
`docs/design-language.md` section 9: do not alter the print sheets (`.print-sheet`, trim guides) because printed output depends on them.

## Tests
- `src/lib/book/print-spec.test.ts`: sizes, bleed, sheet order, spine.
- No test renders `PrintSheets` or the `/print` page itself; only the spec numbers are tested.
- `src/components/book/print-files-panel.test.tsx`: the panel with the generator injected (draft note, progress, error, cancel, downloads).

## How to verify
1. Open `/print` with a draft in the browser. Must be visible: a toolbar with the book title, sheet count, finished size and a Bleed select; then one sheet per page with a dashed trim line.
2. Change bleed to 5 mm. Must be visible: the sheet size in the toolbar grows by 4 mm.
3. Press Print / Save as PDF. Must be visible: the print dialog with the sheets only (toolbar hidden).
4. With an empty photo space, must be visible: a warning that it will print as plain paper.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
The page is the print output: sheet size, bleed and trim marks come only from `src/lib/book/print-spec.ts`. Every page renders at once, so a 100 page book is heavy to open.

## Known limits
- The sizes and bleed are assumed; `PRINT_SPEC_CONFIRMED` is false. Browser Save as PDF has no crop marks, boxes or cover wrap: use the "Files for the printer" panel for those (a draft). No CMYK.
- Only the two square sizes are known to the print code.
- The result depends on the browser's print engine and the visitor choosing the right print settings.
- No check for low resolution photos.

## Open questions
- What does the print partner require (trim sizes, bleed, spine, colour profile, file format)?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
- 2026-11-28: added the Files for the printer panel (D1). Save as PDF stays as a fallback. Who may use the panel in production is an owner decision.
