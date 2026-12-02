---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/editor-shortcuts.ts
updated: 2026-11-30
generated: true
---

# editor-shortcuts.ts

- File: `src/lib/book/editor-shortcuts.ts`
- Folder: [[Lib folder book]]
- Size: 41 lines

**Purpose.** Keyboard shortcuts for the book editor.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `ShortcutAction` | type |  |
| `shortcutFor` | function | What a key press means in the editor, or null when it is not ours. |
| `isTypingTarget` | function | True when the key press is going into a place where people type or pick, so shortcuts must stay out of the way. |
| `isDialogOpen` | function | True while any dialog (preview, picker, confirm, menu panel) is open. |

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

## Tests

- [[Test lib book editor-shortcuts]]

Back to [[Lib index]].
