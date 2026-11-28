---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/saved-for-later.test.ts
updated: 2026-11-28
generated: true
---

# saved-for-later.test.ts

- File: `src/lib/saved-for-later.test.ts`
- Test cases: 7

## Subject

- [[Lib saved-for-later]]

## What it checks

- Save for later
- starts empty and ignores damaged storage
- keeps the book's details and quantity, newest first
- holds a book once: saving it again replaces the earlier entry
- keeps each visitor's list separate
- removes one book and leaves the rest
- names an untitled book and only keeps the preview row when given one
- reports failure when the browser cannot store the list

Back to [[Tests map]].
