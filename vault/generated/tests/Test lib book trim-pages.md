---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/trim-pages.test.ts
updated: 2026-11-28
generated: true
---

# trim-pages.test.ts

- File: `src/lib/book/trim-pages.test.ts`
- Test cases: 8

## Subject

- [[Lib book auto-arrange]]
- [[Lib book design-templates]]
- [[Lib book studio]]

## What it checks

- page limits follow the kind of book
- autofill stops a children's book at 32 pages and a photo book at 100
- arrange stops a children's book at 32 pages and says so
- a theme gives a new children's book 12 pages and a photo book 20
- a theme never grows a children's book past 32 pages, even with many photos
- keeps the shape and kind when a theme is applied
- a turned photo frame keeps inside a page that is not square
- is the same as before on a square page
- turns a frame a quarter turn on a landscape page using real lengths
- turns a frame a quarter turn on a portrait page

Back to [[Tests map]].
