---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/import/to-book.test.ts
updated: 2026-11-29
generated: true
---

# to-book.test.ts

- File: `src/lib/import/to-book.test.ts`
- Test cases: 18

## Subject

- [[Lib import to-book]]

## What it checks

- toUnits
- makes a title page and a unit per chapter heading, and keeps smaller headings in the text
- treats a lone first heading above smaller headings as the title
- keeps words with no heading as one unit with no headline
- planImport
- starts after the last page with content and reuses empty pages
- makes a headline per chapter, links the frames in order and flows without overflow
- is deterministic
- adds pages two at a time when the book has no empty pages left
- keeps the rest out, with a plain warning, when the book is nearly full
- changes nothing when the book is full
- two columns hold the same words, and large text needs more pages
- plans with the same hyphenation the book will use, and stores plain text
- page helpers and the summary line
- ...and 9 more

Back to [[Tests map]].
