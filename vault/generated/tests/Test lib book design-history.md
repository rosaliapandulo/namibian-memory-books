---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/design-history.test.ts
updated: 2026-11-30
generated: true
---

# design-history.test.ts

- File: `src/lib/book/design-history.test.ts`
- Test cases: 7

## Subject

- [[Lib book design-history]]

## What it checks

- design history
- records a change as one undo step and clears redo
- keeps at most 40 steps
- undo and redo walk back and forth
- a look change recorded from outside is undone by one Ctrl+Z
- the toast Undo takes the step back out of the history
- the toast Undo leaves the history alone when more edits followed
- clear forgets everything (a different book was opened)

Back to [[Tests map]].
