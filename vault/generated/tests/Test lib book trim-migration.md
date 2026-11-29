---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/trim-migration.test.ts
updated: 2026-11-29
generated: true
---

# trim-migration.test.ts

- File: `src/lib/book/trim-migration.test.ts`
- Test cases: 8

## Subject

- [[Lib book print-spec]]
- [[Lib book sample-book-registry]]
- [[Lib book template-data]]
- [[Lib book studio]]
- [[Lib book trims]]
- [[Lib print issues]]

## What it checks

- older drafts stay square 20 cm
- ${id}: no size and no kind means the 20 cm square photo book, with nothing repaired
- ${id}: checks the same on an old draft as on the same book set to square-20
- keeps a draft that already says square-30 or square-20, and a draft saved with migrateStudio as it is
- survives a trip through saved JSON
- normalizeStudio keeps and checks the page shape
- keeps every real trim and kind
- replaces an unknown size with the default and says so
- drops a kind the shape cannot carry or that does not exist
- a template keeps its shape and kind when it is saved and loaded

Back to [[Tests map]].
