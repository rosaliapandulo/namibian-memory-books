---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/text-panel.test.ts
updated: 2026-11-30
generated: true
---

# text-panel.test.ts

- File: `src/lib/book/text-panel.test.ts`
- Test cases: 5

## Subject

- [[Lib book text-panel]]

## What it checks

- text on a colour panel
- keeps the words readable on every swatch and on dark and light palette colours
- swaps ink for ivory on a dark panel and keeps a readable choice
- clamps opacity to 0.5 to 1 and radius to 0 to 8
- refuses anything that could inject CSS
- paints a swatch through its variable and blends below full opacity

Back to [[Tests map]].
