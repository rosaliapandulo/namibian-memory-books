---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/photos/quality.test.ts
updated: 2026-11-28
generated: true
---

# quality.test.ts

- File: `src/lib/photos/quality.test.ts`
- Test cases: 6

## Subject

- [[Lib photos quality]]

## What it checks

- photo quality
- uses the contract numbers: sharp from 150, soft from 100, too small below
- is the same dpi the print contract computes
- returns null until the photo's size is known
- judges an unplaced photo as a full page of the chosen book size
- judges a photo against the real page of each new trim, bleed included
- takes the worst place a photo is used and reports every page photo

Back to [[Tests map]].
