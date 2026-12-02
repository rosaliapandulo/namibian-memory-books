---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/print]
path: src/lib/print/issues.ts
updated: 2026-11-30
generated: true
---

# issues.ts

- File: `src/lib/print/issues.ts`
- Folder: [[Lib folder print]]
- Size: 214 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PrintSeverity` | type |  |
| `PrintRule` | type |  |
| `PrintIssue` | type |  |
| `ImageSizes` | type |  |
| `worstSeverity` | const |  |
| `checkPrintContract` | function | Walks the real design and reports everything that would break the print contract (`PRINT_CONTRACT`). |

## Imports

### Components
- none

### Lib modules
- [[Lib book layouts]]
- [[Lib book sample-images]]
- [[Lib book studio]]
- [[Lib book types]]
- [[Lib book trims]]
- [[Lib typography styles]]
- [[Lib print contract]]
- [[Lib print geometry]]

## Imported by

### Routes
- none

### Other modules
- [[Component book PrintFilesPanel]]
- [[Lib book editor-progress]]
- [[Lib book preflight]]
- [[Lib print pdf generate]]
- [[Lib print pdf manifest]]

## Tests

- [[Test lib book trim-migration]]
- [[Test lib print contract-invariants]]
- [[Test lib print kids-text-size]]

Back to [[Lib index]].
