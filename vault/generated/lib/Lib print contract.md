---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/contract.ts
updated: 2026-11-28
generated: true
---

# contract.ts

- File: `src/lib/print/contract.ts`
- Folder: [[Lib folder print]]
- Size: 123 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `TrimRow` | interface | One trim size the shop can print. |
| `PRINT_CONTRACT` | const |  |
| `PrintBinding` | type |  |
| `trimFor` | const |  |
| `isAllowedPageCount` | function | True when `interiorPages` is a count the printer takes as it is (no blank pages added). |
| `printedPageCountFor` | function | The printed count a design of `interiorPages` becomes: rounded up to the next allowed step. |
| `spineWidthMm` | function | Spine width in mm for a printed page count. |
| `coverWrapSize` | function | The flat size of the whole cover (back, spine, front) including bleed, and the wrap of a hardcover. |

## Imports

### Components
- none

### Lib modules
- [[Lib book fonts]]
- [[Lib catalog]]
- [[Lib book print-spec]]

## Imported by

### Routes
- none

### Other modules
- [[Lib photos quality]]
- [[Lib print geometry]]
- [[Lib print issues]]

## Tests

- [[Test lib print print-contract]]

Back to [[Lib index]].
