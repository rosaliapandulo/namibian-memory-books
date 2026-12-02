---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/spread-render.test.tsx
updated: 2026-11-30
generated: true
---

# spread-render.test.tsx

- File: `src/components/book/spread-render.test.tsx`
- Test cases: 5

## Subject

- [[Component book StudioBook]]
- [[Component book PrintSheets]]
- [[Component book SpreadEditor]]
- [[Lib book spread]]
- [[Lib book studio]]
- [[Lib book types]]

## What it checks

- spread renderer
- draws the same picture on both pages, offset by one page, same crop
- keeps rotation on both halves and draws nothing on a page the picture does not reach
- draws nothing extra for a book without a spread
- editing overlay is one page wide and shows the whole picture
- print sheets
- clips the inner (fold) edge of each half and leaves the outer edge in the bleed

Back to [[Tests map]].
