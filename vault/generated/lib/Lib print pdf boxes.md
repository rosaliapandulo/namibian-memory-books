---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/pdf/boxes.ts
updated: 2026-11-29
generated: true
---

# boxes.ts

- File: `src/lib/print/pdf/boxes.ts`
- Folder: [[Lib folder print]]
- Size: 75 lines

**Purpose.** Page box maths for the print PDF.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PT_PER_MM` | const |  |
| `mmToPt` | const |  |
| `MARKS` | const | Where the crop marks and the slug line sit, measured outward from the BLEED edge (so marks never print in the bleed). |
| `MARKS_AREA_MM` | const | Space outside the bleed edge that the page keeps for marks and slug. |
| `Rect` | type |  |
| `PageSpec` | type |  |
| `PageBoxes` | type |  |
| `pageBoxes` | function | All four boxes in points for one page spec. |
| `sheetMmOf` | const | Size of the sheet art (trim plus bleed) in mm: what the page picture must cover. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Lib print pdf build]]
- [[Lib print pdf cover-wrap]]
- [[Lib print pdf manifest]]
- [[Lib print pdf marks]]
- [[Lib print pdf pdf-post]]

## Tests

- [[Test lib print pdf boxes]]

Back to [[Lib index]].
