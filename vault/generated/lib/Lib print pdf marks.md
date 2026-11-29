---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/pdf/marks.ts
updated: 2026-11-29
generated: true
---

# marks.ts

- File: `src/lib/print/pdf/marks.ts`
- Folder: [[Lib folder print]]
- Size: 45 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `Segment` | type | A line in PDF points. |
| `cropMarks` | function | Crop marks: two short lines at each trim corner, one along each edge, starting outside the bleed so they never print in it. |
| `foldMarks` | function | Fold marks of a cover: a short vertical line above and below the page at each fold. |
| `slugOrigin` | function | Where the slug text starts: left aligned with the trim, in the band under the marks. |

## Imports

### Components
- none

### Lib modules
- [[Lib print pdf boxes]]

## Imported by

### Routes
- none

### Other modules
- [[Lib print pdf pdf-post]]

## Tests

- [[Test lib print pdf marks]]

Back to [[Lib index]].
