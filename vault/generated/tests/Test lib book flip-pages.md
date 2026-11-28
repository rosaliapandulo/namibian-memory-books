---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/flip-pages.test.ts
updated: 2026-11-28
generated: true
---

# flip-pages.test.ts

- File: `src/lib/book/flip-pages.test.ts`
- Test cases: 6

## Subject

- [[Lib book flip-pages]]

## What it checks

- flip book sheets
- puts the front cover first and the back cover last
- keeps the sheet count even by adding one blank page to an odd book
- what is in view
- shows a lone cover, a spread of two pages, or one page when narrow
- labels the position in words, without counting the covers as pages
- never reports a page number past the last numbered page
- list view text
- names the covers, counts photos and quotes a shortened caption

Back to [[Tests map]].
