---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/spread.ts
updated: 2026-11-29
generated: true
---

# spread.ts

- File: `src/lib/book/spread.ts`
- Folder: [[Lib folder book]]
- Size: 269 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SpreadSide` | type |  |
| `SpreadData` | type |  |
| `SpreadHalf` | type | What one page draws of its spread: items already moved into this page's own percent space. |
| `SPREAD_WIDTH` | const | Width of the pair in page widths. |
| `SPREAD_FOLD` | const |  |
| `SPREAD_FOLD_HINT` | const | Shown with the tool, so nobody puts a face or a sentence on the fold. |
| `pairIndexOf` | const |  |
| `sideOf` | const |  |
| `leftIndexOfPair` | const |  |
| `completePairs` | const | Pairs that have both pages. |
| `spreadPageOf` | function | The page the spread of this page's pair is stored on, or null when the pair is not complete. |
| `spreadItemsOf` | const | The spread items of the pair a page belongs to (empty when it has none, or the pair is not complete). |
| `spreadImageIds` | const | Image ids held by a page's spread (used by used-photo, sample and template walkers). |
| `spreadSpan` | function | The part of the pair, left to right (0 to 200), that an item covers. |
| `halfItem` | const | An item moved into one page's own space: the right page shifts it 100 points to the left. |
| `spreadHalf` | function | The items one page draws of its pair's spread. |
| `clampSpreadFrame` | function | Keeps a rotated picture inside the pair (0 to 200 across, 0 to 100 down). |
| `clampSpreadItem` | function | Same rules as the cover items, over the width of the pair. |
| `resizeSpreadItem` | function | Handle drag for text and clip art: text resizes freely, clip art keeps its shape. |
| `spreadGeometry` | const | Geometry rules the shared item layer uses; the page and cover use its defaults. |
| `SPREAD_GEOMETRY` | const | The rules for a square page. |
| `newSpreadPhoto` | function | A new picture across the pair, inset a little so its handles are easy to reach. |
| `addSpreadItem` | function |  |
| `updateSpreadItem` | function |  |
| `removeSpreadItem` | function |  |
| `clearSpread` | function |  |
| `setSpreadItemPhoto` | function | Puts a photo in a spread frame, keeping its place and size and centring the crop. |
| `SpreadLayoutId` | type |  |
| `SPREAD_LAYOUTS` | const |  |
| `applySpreadLayout` | function | Puts a ready layout on the pair that holds `pageId`: the spread picture, plus a caption box on each page for the layouts that have them. |
| `normaliseSpreads` | function | Repairs the spreads of a design that came from outside (a template, an import). |
| `hiddenSpreadPages` | function | A spread can be shown only on a left page that has a right page after it. |
| `withoutSpread` | function | A copy of a page without its spread (used when a page is duplicated: a copy cannot share the original's pair). |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book types]]
- [[Lib book trims]]

## Imported by

### Routes
- [[Route sample-book]]

### Other modules
- [[Component book BookStudio]]
- [[Component book FlipBook]]
- [[Component book PrintSheets]]
- [[Component book ReorganizePages]]
- [[Component book SpreadEditor]]
- [[Component book StudioBook]]
- [[Lib book template-data]]

## Tests

- [[Test components book spread-render]]
- [[Test components book text-frame-render]]
- [[Test lib book spread]]

Back to [[Lib index]].
