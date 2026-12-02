---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/trims.ts
updated: 2026-11-30
generated: true
---

# trims.ts

- File: `src/lib/book/trims.ts`
- Folder: [[Lib folder book]]
- Size: 114 lines

**Purpose.** Trims: the finished page shapes a book can have, and the page counts each kind of book can have.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `BookKind` | type | What the book is: a photo book (20 to 100 pages) or a children's picture book (12, 16, 24 or 32 pages). |
| `BOOK_KINDS` | const |  |
| `BOOK_KIND_NAME` | const |  |
| `PAGE_COUNTS` | const | Interior page counts per kind. |
| `Orientation` | type |  |
| `TrimId` | type | The ids of TRIMS. |
| `Trim` | interface |  |
| `TRIMS` | const |  |
| `DEFAULT_TRIM_ID` | const | The trim every older draft has: Classic Square, 20 cm. |
| `isTrimId` | const |  |
| `isBookKind` | const |  |
| `trimById` | function | The trim for an id. |
| `trimAspect` | const | Page width divided by page height. |
| `trimDimensions` | const | "14.8 × 21 cm" |
| `trimsForKind` | const |  |
| `resolveKind` | function | The kind a design has: its own when this trim can carry it, else the first kind the trim allows. |
| `pageCountsFor` | const | Page counts a book of this kind may have. |
| `pageCountsForTrim` | const | Page counts for one trim and kind (empty when the trim cannot carry that kind). |
| `isAllowedCount` | const |  |
| `printedCountFor` | function | The smallest allowed count that holds `interiorPages` (unused pages print blank). |
| `describeCounts` | function | "20 to 100 in steps of 10" or "12, 16, 24 or 32": how to say a list of counts. |
| `bookLimits` | function | Fewest and most interior pages a design can have, from its trim and kind. |
| `kindForPages` | function | The kind a saved line is, read from its page count when only the size and pages are stored (a cart line). |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- [[Route cart]]
- [[Route create]]
- [[Route pricing]]
- [[Route product slug]]

### Other modules
- [[Component admin PriceSettingsPanel]]
- [[Component book ArrangePanel]]
- [[Component book BookStudio]]
- [[Component book FlipBook]]
- [[Component book KidsSection]]
- [[Component book LayoutLibrary]]
- [[Component book NarrationSection]]
- [[Component book OrderBookDialog]]
- [[Component book TrimPicker]]
- [[Component book page-shape]]
- [[Component site ShopBits]]
- [[Lib admin price-draft]]
- [[Lib book auto-arrange]]
- [[Lib book cloud-save]]
- [[Lib book design-templates]]
- [[Lib book free-slot]]
- [[Lib book layout-fit]]
- [[Lib book print-spec]]
- [[Lib book spread]]
- [[Lib book studio]]
- [[Lib book template-data]]
- [[Lib catalog]]
- [[Lib import contents]]
- [[Lib import to-book]]
- [[Lib orders functions]]
- [[Lib pricing price-display]]
- [[Lib pricing pricing-model]]
- [[Lib print contract]]
- [[Lib print issues]]
- [[Lib print pdf generate]]
- [[Lib print pdf manifest]]
- [[Lib shop]]
- [[Lib typography book-flow]]

## Tests

- [[Test lib book trim-migration]]
- [[Test lib book trims]]
- [[Test lib book visual-build]]
- [[Test lib catalog-trims]]
- [[Test lib print print-contract]]

Back to [[Lib index]].
