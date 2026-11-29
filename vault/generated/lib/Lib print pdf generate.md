---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/pdf/generate.ts
updated: 2026-11-29
generated: true
---

# generate.ts

- File: `src/lib/print/pdf/generate.ts`
- Folder: [[Lib folder print]]
- Size: 112 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `RASTER_DPI` | const |  |
| `SpineRequest` | type |  |
| `PrintRasterizer` | interface |  |
| `GenerateInput` | type |  |
| `PrintFiles` | type |  |
| `fileStem` | function | A name that is safe on any computer: letters, digits and dashes. |
| `PRINT_FILES_UNCONFIRMED` | const |  |
| `generatePrintFiles` | function |  |
| `MIN_DRAWN_SPINE_MM` | const | A spine thinner than this carries no wording in the file (the text would be under about 5 pt). |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book print-spec]]
- [[Lib book trims]]
- [[Lib print contract]]
- [[Lib print issues]]
- [[Lib print pdf build]]
- [[Lib print pdf cover-wrap]]
- [[Lib print pdf manifest]]

## Imported by

### Routes
- [[Route print]]

### Other modules
- [[Component book PrintFilesPanel]]
- [[Lib print pdf rasterize]]

## Tests

- [[Test components book print-files-panel]]
- [[Test lib print pdf generate]]

Back to [[Lib index]].
