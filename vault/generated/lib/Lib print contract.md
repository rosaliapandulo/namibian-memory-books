---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/contract.ts
updated: 2026-11-30
generated: true
---

# contract.ts

- File: `src/lib/print/contract.ts`
- Folder: [[Lib folder print]]
- Size: 126 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `TrimRow` | interface | One trim size the shop can print. |
| `PRINT_CONTRACT` | const |  |
| `PrintBinding` | type |  |
| `trimFor` | const |  |
| `pageCountsOf` | function | The page counts the printer takes for a trim and kind (the kind falls back to what the trim carries). |
| `isAllowedPageCount` | function | True when `interiorPages` is a count the printer takes as it is (no blank pages added). |
| `printedPageCountFor` | function | The printed count a design of `interiorPages` becomes: rounded up to the next allowed count. |
| `spineWidthMm` | function | Spine width in mm for a printed page count. |
| `coverWrapSize` | function | The flat size of the whole cover (back, spine, front) including bleed, and the wrap of a hardcover. |

## Imports

### Components
- none

### Lib modules
- [[Lib book fonts]]
- [[Lib book print-spec]]
- [[Lib book trims]]

## Imported by

### Routes
- [[Route print]]

### Other modules
- [[Lib book auto-layout]]
- [[Lib photos quality]]
- [[Lib print geometry]]
- [[Lib print issues]]
- [[Lib print pdf cover-wrap]]
- [[Lib print pdf generate]]
- [[Lib print pdf manifest]]

## Tests

- [[Test lib print kids-text-size]]
- [[Test lib print print-contract]]

Back to [[Lib index]].
