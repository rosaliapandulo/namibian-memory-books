# Flip book

A book that turns pages: drag or swipe a corner, use the arrows or the keyboard. It is built on the same page
renderer as the editor, so what the visitor flips through is what is printed.

## Where it is used
- **Order preview** (editor, Preview book): the customer's own finished book, front cover, every page, back cover.
- **Home page**: a sample book (`src/components/site/SampleBook.tsx`) that turns a few pages by itself while it is
  on screen and stops at the first touch.

Planned next (agreed in the proposal, not built yet): theme picker samples and the editor's spread view.

## Pieces
| File | Job |
| --- | --- |
| `src/components/book/FlipBook.tsx` | The component: controls, list view, zoom (pinch), page sound, tour |
| `src/lib/book/flip-pages.ts` | Which sheets, which are in view, the spoken position, list-view text (tested) |
| `src/lib/book/page-flip-loader.ts` | Loads the engine the first time a flip book is shown |
| `public/vendor/page-flip.browser.js` | The page-turn engine, StPageFlip 2.0.7, MIT licence in `page-flip.LICENSE.txt` |

The engine is served from this site (not a third-party host) and is not part of the main bundle, so pages without a
flip book never download it. `package.json` is managed by Lovable, which is why the file is vendored.

## Behaviour worth knowing
- Odd page counts get one blank page before the back cover so spreads pair up.
- Reduced motion: no tour, much shorter turns.
- Sound and vibration are off until the visitor turns them on (remembered in this browser).
- List view shows every page as plain text for screen readers and slow connections.
- If the engine cannot load, the preview falls back to the earlier flat view.
- In the real editor, dragging a selected photo must never turn the page; the flip book is only used for previewing there.
