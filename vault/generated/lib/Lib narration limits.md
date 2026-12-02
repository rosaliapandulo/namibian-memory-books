---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/narration]
path: src/lib/narration/limits.ts
updated: 2026-11-30
generated: true
---

# limits.ts

- File: `src/lib/narration/limits.ts`
- Folder: [[Lib folder narration]]
- Size: 29 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `MAX_PAGE_NARRATION_MS` | const | One page may be read for at most 3 minutes. |
| `MAX_BOOK_NARRATION_BYTES` | const | All the recordings of one book together stay under 40 MB. |
| `PAGE_TOO_LONG_MESSAGE` | const |  |
| `BOOK_TOO_BIG_MESSAGE` | const |  |
| `formatDuration` | const |  |
| `narrationBytes` | function | Bytes used by the book's recordings, leaving out the page that is being replaced. |
| `LimitCheck` | type |  |
| `checkNarrationLimits` | function | Can this recording be added to the page? |

## Imports

### Components
- none

### Lib modules
- [[Lib narration types]]

## Imported by

### Routes
- none

### Other modules
- [[Component book NarrationSection]]
- [[Lib narration recorder]]
- [[Lib narration save]]

## Tests

- [[Test lib narration narration]]

Back to [[Lib index]].
