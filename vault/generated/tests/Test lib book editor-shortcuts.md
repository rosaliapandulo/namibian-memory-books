---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/editor-shortcuts.test.ts
updated: 2026-11-30
generated: true
---

# editor-shortcuts.test.ts

- File: `src/lib/book/editor-shortcuts.test.ts`
- Test cases: 8

## Subject

- [[Lib book editor-shortcuts]]

## What it checks

- shortcutFor
- maps undo and redo for Ctrl and Cmd
- does not treat a bare letter as a shortcut
- maps Delete and Backspace to delete
- nudges one percent, or five with Shift
- leaves browser and system combinations alone
- isTypingTarget
- is true for inputs, textareas, selects and editable regions
- is false for buttons, the page body and nothing
- isDialogOpen
- is true while a dialog is on the page

Back to [[Tests map]].
