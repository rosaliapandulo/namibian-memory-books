---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/typography]
path: src/lib/typography/canvas-measure.ts
updated: 2026-11-30
generated: true
---

# canvas-measure.ts

- File: `src/lib/typography/canvas-measure.ts`
- Folder: [[Lib folder typography]]
- Size: 69 lines

**Purpose.** The browser's letter measurer for the flow engine: a canvas, the real font, at a fixed reference size, so the result does not depend on the screen, the zoom or the print scale.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `fontShorthand` | const |  |
| `estimateMeasure` | const | Used when there is no canvas: an average letter is about half the font size wide. |
| `canMeasureWithCanvas` | const |  |
| `canvasMeasure` | const |  |
| `loadFlowFonts` | function | Asks the browser to load the fonts of these frames. |

## Imports

### Components
- none

### Lib modules
- [[Lib typography flow]]

## Imported by

### Routes
- none

### Other modules
- [[Component book BookTextBlock]]
- [[Component book WordImportPanel]]
- [[Component book useBookFlow]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
