---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/pdf/cover-wrap.test.ts
updated: 2026-11-29
generated: true
---

# cover-wrap.test.ts

- File: `src/lib/print/pdf/cover-wrap.test.ts`
- Test cases: 8

## Subject

- [[Lib print pdf cover-wrap]]

## What it checks

- coverWrapLayout
- 20 page hardcover 20 cm: spine 4.3, flat trim 434.3 x 230, sheet 440.3 x 236 (the contract size)
- lays out back, spine and front left to right with the wrap around them
- 100 page softcover 30 cm: spine 6.5, sheet 612.5 x 306, no wrap, two fold marks
- 12 page hardcover 15 cm children: spine 3.8, sheet 339.8 x 186
- 16 page hardcover A5 portrait: spine 4, sheet 336 x 246
- 32 page softcover A5 landscape: spine 2.1, sheet 428.1 x 154
- rounds a page count up to the printed count (18 pages print as 20)
- the page spec carries the folds for the marks

Back to [[Tests map]].
