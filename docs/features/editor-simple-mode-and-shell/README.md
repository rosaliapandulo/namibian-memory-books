# Editor simple mode and shell

## Name and one-line job
Editor simple mode and shell: the full-screen frame around the editor and the Simple mode that shows only the four main tools until the customer asks for more.

## Status
shipped.

## Owner decision
Not recorded as a dated decision. The full-screen studio shell is the default and `?shell=classic` keeps the old page-in-the-site layout (`src/lib/book/studio-shell.ts`).

## Who uses it and where
Every customer in the editor, route `/create`.

## How it works
The shell fills the screen and hides and disables the site header, promo bar, skip link and footer while the editor is open, then restores them exactly. At 1024 px and wider the frame does not scroll (the tool panel and the book scroll inside it); below that it scrolls like a page and the rail, panel and book stack. Simple mode is on unless the visitor turned it off in this browser: the rail shows Photos, Text, Layouts and Cover, and a "More" group holds Clip art, Borders, Backgrounds, Themes and Product. The setting is remembered in `localStorage` under `nmb-editor-simple-mode`; if storage is blocked, the default (simple) applies. The top bar shows a short save status line with the full text kept for warnings.

## Key files
- `src/components/book/StudioShell.tsx`: the full-viewport frame.
- `src/lib/book/studio-shell.ts`: `shellFromSearch` and `hideSiteChrome`.
- `src/lib/book/simple-mode.ts`: tool groups, remembered setting, active rail tool, save status line.
- `src/components/book/BookStudio.tsx`: where the rail uses these.
- `src/components/book/DraftsButton.tsx`: the saved books menu in the top bar.
- `src/components/book/CoachMarks.tsx`: first-run tips that name the rail and More.
- `src/routes/create.tsx`: chooses the shell.

## Data and API
Browser only. `localStorage` keys: `nmb-editor-simple-mode`, `nmb-editor-tips-done`.

## Design rules that apply
`docs/design-language.md` section 5 (editor panels: rail with sentence case labels, active tool clear) and section 7 (focus order rail, panel, canvas; hidden parts must be inert).

## Tests
- `src/lib/book/simple-mode.test.ts`: groups, remembered setting, blocked storage.
- `src/lib/book/studio-shell.test.ts`: shell choice and inert header and footer.
- `src/components/book/book-studio-shell.test.tsx`: the editor in its shell.
- `src/components/book/coach-marks.test.tsx`: tips shown once.

## How to verify
1. Open `/create` on desktop. Must be visible: no site header or footer, a rail with Photos, Text, Layouts, Cover and More.
2. Press Tab from the top. Must be visible: focus moves through the editor only, never to the hidden site header.
3. Open More (or press "Show all tools"). Must be visible: Clip art, Borders, Backgrounds, Themes, Product.
4. Open `/create?shell=classic`. Must be visible: the editor inside the normal site layout.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
None for print. The shell avoids double scrolling on desktop.

## Known limits
- The classic shell is a fallback and gets less testing.
- The rail button at the bottom reads "Show all tools" or "Show fewer tools" and flips the setting for this browser only.

## Open questions
- Should the classic shell be removed?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
