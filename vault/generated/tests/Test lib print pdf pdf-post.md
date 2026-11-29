---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/pdf/pdf-post.test.ts
updated: 2026-11-29
generated: true
---

# pdf-post.test.ts

- File: `src/lib/print/pdf/pdf-post.test.ts`
- Test cases: 8

## Subject

- [[Lib print pdf pdf-post]]

## What it checks

- postProcessPdf
- makes larger pages, sets all boxes and keeps the page count
- draws 8 crop marks and the slug text on each page
- writes the metadata
- accepts one spec per page (a cover page can differ)
- slug line
- names the book, the part, the size and the draft notice
- drops the draft notice once the values are confirmed
- shortens a long title and keeps only letters the slug font can draw
- applyMeta survives a title in another script

Back to [[Tests map]].
