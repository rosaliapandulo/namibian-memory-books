---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/prefs]
path: src/lib/prefs/rail.ts
updated: 2026-11-29
generated: true
---

# rail.ts

- File: `src/lib/prefs/rail.ts`
- Folder: [[Lib folder prefs]]
- Size: 83 lines

**Purpose.** Pure helpers for the reorderable tool rail (slice S3).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `DRAG_THRESHOLD_PX` | const | Pointer movement (px) before a press turns into a drag, so taps and scrolls still work. |
| `applyOrder` | function | The default list with the saved order applied. |
| `inOrder` | function | Orders the ids of one group (for example the tabs under More) by the full order. |
| `moveToIndex` | function | Moves one tab to a new place inside its group. |
| `moveBy` | const | One step earlier (-1) or later (+1) inside the group. |
| `positionIn` | function |  |
| `toStored` | function | What to store: nothing at all when the order is the default, so "reset" and "never changed" look the same. |
| `passedThreshold` | const | True once the pointer has moved far enough to count as a drag. |
| `nearestSlot` | function | Which slot a dragged tab lands in: the one whose centre is nearest. |
| `moveMessage` | function | The spoken result of a move. |
| `edgeMessage` | function |  |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Component book BookStudio]]
- [[Component book RailReorder]]
- [[Lib book simple-mode]]

## Tests

- [[Test lib prefs rail]]

Back to [[Lib index]].
