---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/print-spec.test.ts
updated: 2026-11-30
generated: true
---

# print-spec.test.ts

- File: `src/lib/book/print-spec.test.ts`
- Test cases: 6

## Subject

- [[Lib book print-spec]]

## What it checks

- print sheets
- adds the bleed to both sides of the trim size and says how much the artwork grows
- gives each new trim its own width and height with the bleed on every side
- falls back to the smallest square size for anything unknown
- keeps the bleed sensible
- prints the front cover, every page in order, then the back cover
- resolves the spine like the preview: own wording/colour, else cover title/colour

Back to [[Tests map]].
