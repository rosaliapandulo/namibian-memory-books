---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/pricing/price-store.test.ts
updated: 2026-11-28
generated: true
---

# price-store.test.ts

- File: `src/lib/pricing/price-store.test.ts`
- Test cases: 4

## Subject

- [[Lib pricing price-store]]

## What it checks

- price settings migration
- falls back to no prices for missing or damaged data
- keeps valid entries and drops invalid ones
- price store
- starts empty, loads what was saved, and tells subscribers about changes
- keeps working in memory when the browser refuses to store it

Back to [[Tests map]].
