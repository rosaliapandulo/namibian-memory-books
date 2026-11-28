---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/simple-mode.ts
updated: 2026-11-28
generated: true
---

# simple-mode.ts

- File: `src/lib/book/simple-mode.ts`
- Folder: [[Lib folder book]]
- Size: 71 lines

**Purpose.** Rail tools for the full-screen editor, the Simple mode grouping, and what is remembered per browser.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SIMPLE_MODE_KEY` | const |  |
| `RailTool` | type |  |
| `SIMPLE_MAIN_TOOLS` | const | Shown straight on the rail in Simple mode. |
| `MORE_TOOLS` | const | Tucked under "More" in Simple mode. |
| `TOOL_LABELS` | const |  |
| `DEFAULT_RAIL_ORDER` | const |  |
| `railGroups` | function | The saved tab order (from the Display settings) is applied inside each group; the grouping itself never changes. |
| `KeyValueStore` | type |  |
| `readSimpleMode` | function | Simple mode is on unless the visitor turned it off in this browser. |
| `writeSimpleMode` | function |  |
| `EditorTool` | type |  |
| `activeRailTool` | function | The rail button that should look pressed. |
| `saveStatusLine` | function | A short line for the top bar, plus the full text when it is too long or is a warning (so it is never cut off or hidden). |

## Imports

### Components
- none

### Lib modules
- [[Lib prefs rail]]

## Imported by

### Routes
- none

### Other modules
- [[Component book BookStudio]]

## Tests

- [[Test components book book-studio-shell]]
- [[Test components book rail-and-outline]]
- [[Test lib book simple-mode]]

Back to [[Lib index]].
