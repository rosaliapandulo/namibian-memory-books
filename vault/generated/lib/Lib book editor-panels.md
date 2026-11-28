---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/editor-panels.ts
updated: 2026-11-28
generated: true
---

# editor-panels.ts

- File: `src/lib/book/editor-panels.ts`
- Folder: [[Lib folder book]]
- Size: 47 lines

**Purpose.** Loading state and navigation rules for the editor's heavy panels.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PanelStatus` | type |  |
| `createPanelLoader` | function | Wraps a dynamic import so a panel loads on first use, loads once, can be warmed up while the browser is idle, and can be tried again after a failed load (for example a dropped connection). |
| `CreateStep` | type |  |
| `GalleryState` | type |  |
| `themesGalleryMode` | const | The theme gallery covers the editor (a panel) once the editor exists; before that it is the full page. |
| `openThemesGallery` | function |  |
| `closeThemesGallery` | function |  |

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

- [[Test lib book editor-panels]]

Back to [[Lib index]].
