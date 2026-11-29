---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/bubble-geometry.test.ts
updated: 2026-11-29
generated: true
---

# bubble-geometry.test.ts

- File: `src/lib/book/bubble-geometry.test.ts`
- Test cases: 7

## Subject

- [[Lib book bubble-geometry]]

## What it checks

- bubble shapes
- keeps every point and the tail tip inside the 100 x 100 canvas, for every shape and both tails
- puts the tail on the chosen side and mirrors it exactly
- draws a closed body for every shape, and the thought bubble leads with small circles
- flips the tail
- bubble data
- repairs a stored bubble and never throws
- survives saving and loading as JSON
- is repaired by normalizeStudio (bad bubble and bad panel are dropped, the text stays)

Back to [[Tests map]].
