---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/geometry.ts
updated: 2026-11-29
generated: true
---

# geometry.ts

- File: `src/lib/print/geometry.ts`
- Folder: [[Lib folder print]]
- Size: 135 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `MM_PER_INCH` | const |  |
| `MM_PER_PT` | const |  |
| `PageMm` | type |  |
| `pageMm` | const |  |
| `PlacementWhere` | type | Where a picture sits: the front cover, the back cover or an interior page. |
| `PhotoPlacement` | type |  |
| `effectiveDpi` | function | Pixels per inch of the picture as printed: how many pixels of the photo land on one inch of paper. |
| `rectMm` | const | Size in mm of a percent rectangle on a page. |
| `need` | function |  |
| `listPhotoPlacements` | function | Every picture that will be drawn in the book, with its real placed size. |
| `rotatedBounds` | function | Axis-aligned box (percent of the page) that contains a rectangle after it is rotated about its centre. |
| `overshootMm` | function | How far (mm) a percent box reaches past the trim (positive) or sits inside it (negative), as the worst of the four edges. |
| `estimateTextHeightMm` | function | Rough height (mm) that `text` needs in a box `widthMm` wide. |

## Imports

### Components
- none

### Lib modules
- [[Lib book layouts]]
- [[Lib book studio]]
- [[Lib book types]]
- [[Lib print contract]]

## Imported by

### Routes
- none

### Other modules
- [[Component book ArrangePanel]]
- [[Lib book auto-arrange]]
- [[Lib book auto-layout]]
- [[Lib photos quality]]
- [[Lib print issues]]

## Tests

- [[Test lib print print-contract]]

Back to [[Lib index]].
