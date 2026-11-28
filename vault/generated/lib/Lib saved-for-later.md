---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/saved-for-later.ts
updated: 2026-11-28
generated: true
---

# saved-for-later.ts

- File: `src/lib/saved-for-later.ts`
- Folder: [[Lib index]]
- Size: 86 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SavedItem` | type |  |
| `readSaved` | function |  |
| `addSaved` | function | Adds (or replaces) an item; returns the new list, or null when the browser could not store it. |
| `removeSaved` | function |  |
| `savedFromCartRow` | function | The fields kept for a cart row. |
| `useSavedForLater` | function | The saved list for a visitor, kept in step with this browser's storage. |

## Imports

### Components
- none

### Lib modules
- [[Lib dev-auth]]

Packages: `react`

## Imported by

### Routes
- [[Route cart]]

### Other modules
- [[Component site SavedForLater]]

## Tests

- [[Test lib saved-for-later]]

Back to [[Lib index]].
