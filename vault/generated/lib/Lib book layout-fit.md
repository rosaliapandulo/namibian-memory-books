---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/layout-fit.ts
updated: 2026-11-30
generated: true
---

# layout-fit.ts

- File: `src/lib/book/layout-fit.ts`
- Folder: [[Lib folder book]]
- Size: 39 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `MIN_SLOT_MM` | const | A photo space smaller than this on either side (mm) is too small to hold a picture. |
| `MAX_SLOT_RATIO` | const | A photo space longer than this many times its short side is a sliver, not a picture. |
| `layoutFitProblems` | function | Layouts are percent of the page, so a trim changes their real size in millimetres. |
| `layoutsForTrim` | function | The layouts a trim can use well. |

## Imports

### Components
- none

### Lib modules
- [[Lib book types]]
- [[Lib book trims]]

## Imported by

### Routes
- none

### Other modules
- [[Component book LayoutLibrary]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
