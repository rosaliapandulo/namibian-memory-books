---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/pdf/build.ts
updated: 2026-11-30
generated: true
---

# build.ts

- File: `src/lib/print/pdf/build.ts`
- Folder: [[Lib folder print]]
- Size: 161 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `Rgb` | type |  |
| `RenderedImage` | type |  |
| `BuildProgress` | type |  |
| `BuildOptions` | type |  |
| `BuildCancelled` | class |  |
| `InteriorInput` | type |  |
| `buildInteriorPdf` | function | The interior as one PDF: every page at trim + bleed, boxes and marks set, blank pages added at the end. |
| `CoverInput` | type |  |
| `mmRectToPdf` | function | Places a rectangle given in mm from the top left of the flat TRIM into PDF points. |
| `buildCoverPdf` | function | The cover as one flat PDF page: back, spine and front, with the wrap, fold marks and crop marks. |

## Imports

### Components
- none

### Lib modules
- [[Lib print pdf boxes]]
- [[Lib print pdf pdf-post]]
- [[Lib print pdf cover-wrap]]

Packages: `@cantoo/pdf-lib`

## Imported by

### Routes
- none

### Other modules
- [[Component book PrintFilesPanel]]
- [[Lib book progress-steps]]
- [[Lib print pdf generate]]
- [[Lib print pdf rasterize]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
