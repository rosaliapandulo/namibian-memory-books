---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/design-history.ts
updated: 2026-11-30
generated: true
---

# design-history.ts

- File: `src/lib/book/design-history.ts`
- Folder: [[Lib folder book]]
- Size: 45 lines

**Purpose.** The undo and redo lists of the editor.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `History` | type | The undo and redo lists of the editor. |
| `HISTORY_LIMIT` | const | How many steps are kept. |
| `createHistory` | const |  |
| `recordChange` | function | Remember `before` as the state to return to; a new change ends any redo. |
| `undoStep` | function | One step back. |
| `redoStep` | function | One step forward. |
| `undoTo` | function | The Undo button on a message goes back to `before`. |
| `clearHistory` | function |  |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- [[Route create]]

### Other modules
- [[Component book BookStudio]]

## Tests

- [[Test components book editor-quick-tools]]
- [[Test lib book design-history]]

Back to [[Lib index]].
