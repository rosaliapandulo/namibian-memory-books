---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/pdf/pdf-post.ts
updated: 2026-11-30
generated: true
---

# pdf-post.ts

- File: `src/lib/print/pdf/pdf-post.ts`
- Folder: [[Lib folder print]]
- Size: 109 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PdfMeta` | type |  |
| `slugSafe` | function | Letters the standard slug font cannot draw are replaced, so a title in any script never stops the file. |
| `SlugInput` | type |  |
| `slugLine` | function | The text printed outside the trim: book id, part, size, page and the draft notice. |
| `setPageBoxes` | function | Set the five boxes of a page from its spec. |
| `drawMarks` | function | Draw crop marks, fold marks and the slug line. |
| `decoratePage` | function | Boxes, marks and slug in one call. |
| `applyMeta` | function |  |
| `postProcessPdf` | function | Wrap a finished PDF (one page per sheet) with boxes and marks. |
| `readBoxesMm` | function | Read the boxes of a page back, in millimetres, for a check or a report. |

## Imports

### Components
- none

### Lib modules
- [[Lib print pdf boxes]]
- [[Lib print pdf marks]]

Packages: `@cantoo/pdf-lib`

## Imported by

### Routes
- none

### Other modules
- [[Lib print pdf build]]

## Tests

- [[Test lib print pdf pdf-post]]

Back to [[Lib index]].
