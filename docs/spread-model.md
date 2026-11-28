# Spread model (picture across the fold)

## Shape
Pages are single and pair as (1,2), (3,4) ... after the lone front cover (the flip book does the same). Pair k is `pages[2k]` and `pages[2k+1]`.

A spread is stored on the LEFT page of the pair:

    page.spread = { items: CoverItem[] }

Items are the same `CoverItem` as cover and page items (photo, text, clip art), with one rule: `x` and `w` are percent of ONE page's width measured from the left edge of the left page, so they run 0 to 200 and the fold is at x = 100. `y` and `h` are percent of the page height (0 to 100). Rotation is in degrees about the item centre. Code: `src/lib/book/spread.ts`.

## Why this shape
- Smallest change: one optional field, no new document type, old drafts have no field and are unchanged.
- One coordinate rule. Because each page is a square, 0 to 200 by 0 to 100 keeps rotation exact, and the existing photo gestures work unchanged on a box one page wide that overflows onto the right page.
- Each page draws its half by moving the items 100 points left (right page) and clipping to the page. Both halves use the same image URL, size, crop and rotation, so they line up exactly and the browser fetches and decodes the picture once.
- Not stored per page as duplicates, so there is nothing to keep in sync.
- An explicit `pairIndex` was rejected: it would repeat what the page position already says and could drift.

## Behaviour
- Editor: the open book shows an overlay with the whole picture (move, resize, rotate, crop, delete). Layouts panel, section "Across both pages", three ready layouts, hint "Keep faces and words away from the fold."
- Flip book, editor thumbnails, Reorganize, /sample-book: `spreadHalf(design, pageIndex)` passed to `StudioPageView`.
- Print (`PrintSheets`): `spreadHalf(design, index, { trimMm, bleedMm })`. Each half ends exactly at the fold (inner bleed strip is clipped) and bleed is added on the outer edges only; a picture touching an outer edge grows by the bleed equally on both halves. Layflat binding is better: with a glued spine a few millimetres next to the fold are lost. The /print page says so.
- Used photos, sample ids, `replaceStudioPhoto`, templates (`designToTemplate`, `templateToDesign`), `normalizeStudio` all include spread items. A duplicated page does not copy the spread.
- Print contract: the pages are still plain squares, so `src/lib/print` needs no change; a spread-aware rule would read `page.spread` there.

## Limits
- Cover stays single.
- A spread on a page that becomes a right-hand page (pages added, deleted or moved one at a time) is kept but hidden, and the panel says so. `normalizeStudio` drops it. Add pages two at a time.
- The last page of an odd book has no partner and cannot carry a spread.
- Faces or words on the fold cannot be detected; only the hint warns.
- Gallery and theme previews do not draw halves.

## For text frames (A5)
Reuse `SpreadHalf`, `spreadHalf()`, `SPREAD_GEOMETRY` and the `geometry` prop of `CoverItemsLayer`; a frame that runs on across the pair is a spread text item.
