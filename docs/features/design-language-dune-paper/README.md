# Design language: Dune Paper

## Name and one-line job
Design language (Dune Paper): the shared look of the site, meaning colours, type, spacing, component rules, imagery and accessibility, kept consistent by tokens and a few automatic checks.

## Status
building. The colour tokens, contrast fixes, touch heights, reduced motion, toast style and the plain-copy rules on public pages are in place. Some items of the proposal are still open (listed in Known limits).

## Owner decision
Not recorded as a dated decision. The client chose the warm editorial look (ivory, espresso, terracotta, Cormorant and Jost) and `docs/design-language.md` section 9 says not to change that family. The document itself still says "Status: proposal. Nothing here is applied yet", which is out of date: parts are applied in `src/styles.css` and `src/components/ui/`.

## Who uses it and where
Everyone building or reviewing screens. Customers see it everywhere. The editor keeps its own `--studio-*` tokens.

## How it works
Colours are tokens in `src/styles.css` (light and dark), mapped onto the shadcn variable names, including teal for focus rings, a darker field border so inputs are visible, and gold-soft badges. A test reads the real tokens and checks contrast for the pairs the site uses. Another test reads the source of the public routes and fails on em dashes, text below 12 px, gradient fills and corners rounder than 4 px, so new pages cannot drift. Buttons and inputs grow to 44 px on touch screens. Reduced motion is respected. The toast style and price text follow the document.

## Key files
- `docs/design-language.md`: the full proposal (tokens, type scale, component rules, clip art style, accessibility, ten easy fixes, what not to change).
- `src/styles.css`: the tokens and component styles.
- `src/styles.contrast.test.ts`: contrast and token checks.
- `src/routes/route-polish.test.ts`: copy and style rules on public routes.
- `src/components/ui/button.tsx`: button sizes and touch heights.
- `src/components/ui/input.tsx`: input heights.
- `src/components/ui/sonner.tsx`: toast style.
- `src/components/site/layout.ts`: shared page width, padding, section rhythm and flat button classes.
- `src/components/site/ThemeToggle.tsx`: light and dark switch.
- `src/routes/__root.tsx`: fonts and theme script.
- `docs/image-prompts.md`: prompts for imagery in the style.

## Data and API
None. The light or dark choice is stored in the browser.

## Design rules that apply
This feature is the rule set: `docs/design-language.md`, all sections. Section 9 lists what must not change: the palette family and type pairing, the flip book engine, the book renderer, layout registry, cover styles, print sheets and customer content colours.

## Tests
- `src/styles.contrast.test.ts`
- `src/routes/route-polish.test.ts`
- `src/lib/shop-copy.test.ts`: shop copy rules.

## How to verify
1. Run the two tests above. They must pass.
2. Open `/`, `/shop`, `/cart` and `/admin` in light and dark mode at phone width. Must be visible: readable text, visible field borders, a teal focus ring when tabbing, no text clipped.
3. Tab through a form. Must be visible: a focus ring on every control.
4. On a phone or touch emulation, buttons and inputs are at least 44 px high.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Do not restyle `.print-sheet`, trim guides or book paper colours. Fonts load from Google Fonts with `display=swap`.

## Known limits
- Fonts: Jost 300, Cormorant 400 and italics, and the two script fonts used only by the editor still load on every page (proposal fix 8).
- Text of 10 or 11 px still appears in editor and some site files (for example the clip art picker, drafts menu, layout library, spine editor and the sample book page); the 12 px rule is tested only on the listed public routes.
- The route polish test covers 21 listed files, not every file.
- Studio dark tokens and the dark editor were not checked.
- `docs/design-language.md` says 8 px radius and 12 px cards; the tests and code now use 4 px corners on public pages, so the document and code disagree there.

## Open questions
- Should `docs/design-language.md` be rewritten to match what is applied (4 px corners, Dune Paper name)?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
