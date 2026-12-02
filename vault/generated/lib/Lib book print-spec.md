---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/print-spec.ts
updated: 2026-11-30
generated: true
---

# print-spec.ts

- File: `src/lib/book/print-spec.ts`
- Folder: [[Lib folder book]]
- Size: 60 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PRINT_SPEC_CONFIRMED` | const | Set to true once the print partner has confirmed the numbers in this file. |
| `BLEED_OPTIONS_MM` | const | Bleed choices offered on the print page (mm added on every side). |
| `DEFAULT_BLEED_MM` | const |  |
| `isPrintSize` | const |  |
| `clampBleed` | function |  |
| `sheetSize` | function | Sheet size (trim plus bleed on both sides) in mm, and how much the artwork is enlarged to fill it. |
| `PrintSheet` | type |  |
| `printSequence` | function | The order the sheets are printed in: front cover, every interior page, back cover. |
| `resolveSpine` | function | What the spine should say and which colour it takes, resolved exactly as the on-screen spine preview does (own wording, else the cover title; "cover" colour = the front cover's colour). |
| `sheetLabel` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book trims]]

## Imported by

### Routes
- [[Route print]]

### Other modules
- [[Component book PrintSheets]]
- [[Lib launch-readiness]]
- [[Lib print contract]]
- [[Lib print pdf generate]]
- [[Lib print pdf manifest]]

## Tests

- [[Test lib book print-spec]]
- [[Test lib book trim-migration]]
- [[Test lib print print-contract]]

Back to [[Lib index]].
