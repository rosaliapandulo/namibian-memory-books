---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/editor-quick-tools.test.tsx
updated: 2026-11-30
generated: true
---

# editor-quick-tools.test.tsx

- File: `src/components/book/editor-quick-tools.test.tsx`
- Test cases: 5

## Subject

- [[Component book BookStudio]]
- [[Lib book design-history]]
- [[Lib book studio]]

## What it checks

- progress line
- shows a progress bar with a number and plain words
- undo for changes made outside the editor
- Ctrl+Z takes back a theme or look change in one step, and Ctrl+Y brings it back
- quick toolbar on a selected cover item
- is not there until something is selected
- deletes with the same undo as the Delete key, and duplicates and reorders
- duplicating is one undo step

Back to [[Tests map]].
