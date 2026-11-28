# Flip book and sound

## Name and one-line job
Flip book and sound: shows a book that turns pages with a drag, arrows or the keyboard, optionally with a page-turn sound, built on the same renderer as the editor.

## Status
shipped. Tested with a mouse and emulated touch; not on physical devices.

## Owner decision
Not recorded as a dated decision. The warm editorial flip book look was chosen by the client (`docs/design-language.md`, section 9: do not touch the page-turn engine, its sound and vibration defaults, or the list view fallback). Behaviour is described in `docs/flip-book.md`.

## Who uses it and where
Visitors on the home page (sample book), the theme picker ("Flip through"), and customers in the editor (Preview book and the Book view toggle).

## How it works
The component loads the page-turn engine (StPageFlip, MIT licence) the first time a flip book is shown, from this site and not a third party. It builds sheets from a design: front cover, every page, back cover, with one blank page before the back cover when the page count is odd so spreads pair up. Controls: drag or swipe a corner, arrows, keyboard, pinch zoom, a list view that shows every page as plain text, and an optional tour. Sound and vibration are off until the visitor turns them on (remembered in `localStorage` under `nmb-flip-sound`); the recorded clip is used and a synthesised paper sound is the fallback. With reduced motion there is no tour and turns are much shorter. If the engine cannot load, the preview falls back to the earlier flat view. In the editor's Book view, editing is paused so dragging a photo can never turn a page.

## Key files
- `src/components/book/FlipBook.tsx`: the component.
- `src/lib/book/flip-pages.ts`: which sheets, which are in view, the spoken position, list view text.
- `src/lib/book/page-flip-loader.ts`: loads the engine on first use.
- `src/lib/book/page-sound.ts`: the page-turn sound player.
- `public/vendor/page-flip.browser.js`: the engine, version 2.0.7.
- `public/vendor/page-flip.LICENSE.txt`: its licence.
- `public/sounds/page-turn.mp3`: the recorded page-turn clip.
- `src/components/site/SampleBook.tsx`: the self-turning home page sample.
- `src/components/site/TemplateFlipDialog.tsx`: flip through a design.
- `docs/flip-book.md`: behaviour notes.

## Data and API
No server. `localStorage` key `nmb-flip-sound`. The engine is vendored because `package.json` is managed by Lovable.

## Design rules that apply
`docs/design-language.md` section 4 (reduced motion), section 7 (no auto-playing loops over 5 seconds without a pause control; the home sample stops on first touch) and section 9 (do not touch the engine or defaults).

## Tests
- `src/components/book/flip-book.test.tsx`: the component.
- `src/lib/book/flip-pages.test.ts`: sheets and positions.
- `src/lib/book/page-sound.test.ts`: the sound player.
- `src/components/site/SampleBook.test.tsx`: the home sample.

## How to verify
1. Open `/` and scroll to the sample book. Must be visible: the book turns a few pages by itself and stops when touched.
2. In the editor press Preview. Must be visible: the customer's own book with front cover, pages and back cover; arrows turn pages.
3. Turn on sound in the controls, then turn a page. Must be heard: a page-turn sound; off by default after a fresh browser profile.
4. Switch to list view. Must be visible: every page as plain text.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
The engine file is not in the main bundle, so pages without a flip book never download it. Printing uses `/print`, not the flip book (see print-file-page).

## Known limits
- The engine is vendored and not updated by the package manager (tech-debt item TD-022).
- Pages are single squares paired as spreads; a real cross-fold picture needs a spread model.
- Physical touch devices were not tested.

## Open questions
- None recorded.

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
