# Fonts library

## Name and one-line job
Fonts library: a set of 12 to 16 free font families, served from this site, that customers can use in their books, with real bold weights and fast loading.

## Status
planned. Part of phase A (first item) and needed by phases B and C.

## Owner decision
2026-11-28 (`docs/ideas/publication-capabilities.md`): self-hosted variable fonts, free tools only. The ideas note asks whether the 12 to 16 free font files (OFL licence) may be downloaded from Google Fonts into the project; an answer is not recorded in any document, so treat the download as not yet approved.

## Who uses it and where
Customers in the editor (text and caption tools), the flip book and the print file; the children's book adds friendly reading fonts (Lexend, Atkinson Hyperlegible, a rounded face).

## How it works
Planned: font files live in the project and load on demand, by language where possible, so slow connections are not penalised. The same fonts must be available to the editor, the flip book and the print file, and later be embedded in the print PDF. Today the site loads Cormorant Garamond, Jost, Dancing Script and Caveat from Google Fonts on every page, and captions offer four families (serif, sans, script, playful).

## Key files
Existing files this work will change:
- `src/routes/__root.tsx`: where fonts are loaded today.
- `src/styles.css`: font variables.
- `src/lib/book/types.ts`: `CaptionFont`.
- `src/lib/book/studio.ts`: caption style and text box fonts.
- `src/components/book/BookStudio.tsx`: font controls.
- `docs/ideas/publication-capabilities.md`: the plan.
New files are not named yet (to be created): font files, a font registry and its test.

## Data and API
Font files under the public folder (or bundled assets). The design JSON stores a font id; unknown ids must fall back safely.

## Design rules that apply
`docs/design-language.md` section 3 (two families and three files for the site; customer fonts are for book content only and should load lazily).

## Tests
To be created first: every font id in the registry has a file and a licence note; an unknown font id falls back; the print contract test "fonts available" (see print-contract-and-pdf).

## How to verify
Acceptance checks (to run when built):
1. Pick each font for a text box. Must be visible: the font changes on the page, with a real bold where offered.
2. Load `/` and check the network list. Must be visible: no customer-only font file downloaded.
3. Open the print file. Must be visible: the same fonts as in the editor.
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Measure bytes on first load; lazy-load by language. Variable fonts keep the file count down. Fonts must be embeddable in the PDF.

## Known limits
- Nothing built. The list of families is not chosen (only the children's fonts are named).
- Licences must be recorded per font (OFL).

## Open questions
- May the font files be downloaded from Google Fonts into the project?
- Which 12 to 16 families?

## Changelog
- 2026-11-28: folder written as planned.
