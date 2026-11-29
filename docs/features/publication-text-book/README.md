# Publication: text book (phase C)

## Name and one-line job
Publication: text book (phase C): lets customers make a book made mostly of text, such as a memoir or recipe collection, with imported documents, chapters, a contents page and proper typography.

## Status
building. C1 (Word import) and C2 (book styles, contents page, footnotes) are done; see `docs/text-book.md`.

## Owner decision
2026-11-28 (`docs/ideas/publication-capabilities.md`): the order is photo book and magazine, children's book, text book, print-ready PDF last. Free tools only.

## Who uses it and where
Customers in the editor, in a text-first mode (not designed yet).

## How it works
Planned scope:
1. Import from Word and Google Docs (the ideas note names the mammoth library), with paragraph and character styles.
2. Text that flows across many pages, chapters, a generated contents page, page numbers, front and back matter, footnotes.
3. Typography: justified text with hyphenation, drop caps, section breaks.

Today the editor has single captions and free text boxes per page, no flow between pages, no chapters and no import.

## Key files
Existing files this work builds on:
- `src/lib/book/studio.ts`: the document model.
- `src/lib/book/types.ts`: page and text item types.
- `src/components/book/StudioBook.tsx`: shared renderer, text box styling and drop cap.
- `src/lib/book/page-extras.ts`: page numbers.
- `docs/ideas/publication-capabilities.md`: the plan.
- `docs/publication-libraries.md`: library research.
New files are not named yet (to be created).

## Data and API
The imported text must be stored in the design JSON (or beside it) and survive the account save. No routes planned. Large documents need a size limit decided with the owner.

## Design rules that apply
`docs/design-language.md` section 3 (measure of 60 to 70 characters, left aligned body text, never prices in the display serif) and section 7.

## Tests
To be created first: text flow tests (a long text fills N pages and never loses or repeats a word), import tests with sample Word files, contents page tests, and the print contract tests.

## How to verify
Acceptance checks (to run when built):
1. Import a sample Word file with three chapters. Must be visible: the chapters as headings, text flowing over pages, and a contents page with right page numbers.
2. Edit a paragraph in the middle. Must be visible: the following pages re-flow with no lost text.
3. Open the print file. Must be visible: the same pages, fonts embedded as shown.
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Long text means many pages rendering at once; flow must be computed off the main thread or in chunks. Hyphenation dictionaries load by language.

## Known limits
- Built so far: Word import (C1), see `docs/word-import.md`; book styles, a contents page (numbers updated on request) and footnotes at the page foot or the end (C2), see `docs/text-book.md`. Not built: mixed styles inside one frame, a first-line indent, importing pictures.
- Tables become plain lines; bold and italic are not kept (a frame has one style).

## Open questions
- Which languages must hyphenate (the ideas note says English, Afrikaans, German)?
- Which maximum length of text book is expected?

## Changelog
- 2026-11-29: C2 done. Ten book styles, "Add a contents page" and "Update contents" in the Book block of the Text panel, footnotes at the page foot or at the end (choice in the Word import summary), and text now fits the frame on non-square pages. Tests: book-styles, footnotes, contents, to-book. Checked in the browser on a scratch book (4 chapters, 9 notes, contents page, notes at the foot, preview, 390 px).
- 2026-11-28: C1 done. "Import from Word" in the Text panel (Magazine section): a .docx is read in the browser with mammoth (loaded on demand), a summary asks first, then the title, chapters and text are added as linked frames after the last used page, as one Undo step. Tests: `src/lib/import/*.test.ts`, `src/components/book/word-import-panel.test.tsx`. Checked in the browser on a scratch book (1,586 words, 7 pages, undo, import again with two columns, preview, print file, 390 px).
- 2026-11-28: folder written as planned.
