---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/flip-pages.ts
updated: 2026-11-28
generated: true
---

# flip-pages.ts

- File: `src/lib/book/flip-pages.ts`
- Folder: [[Lib folder book]]
- Size: 48 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `FlipSheet` | type |  |
| `flipSheets` | function | Front cover, every interior page, back cover. |
| `visibleSheetIndexes` | function | Which pages are in view for the current engine position: a lone cover, a spread, or one page on a narrow screen. |
| `flipLabel` | function | Spoken and written position, e.g. |
| `describeSheet` | function | One line of plain text for each sheet, used by the list view (screen readers and slow connections). |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]

## Imported by

### Routes
- none

### Other modules
- [[Component book FlipBook]]

## Tests

- [[Test lib book flip-pages]]

Back to [[Lib index]].
