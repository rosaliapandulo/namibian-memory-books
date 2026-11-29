---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/spread.test.ts
updated: 2026-11-29
generated: true
---

# spread.test.ts

- File: `src/lib/book/spread.test.ts`
- Test cases: 30

## Subject

- [[Lib book spread]]

## What it checks

- pairs
- pairs pages as (1,2), (3,4) after the lone cover, left page first
- finds the spread from either page of the pair
- cannot put a spread on a page with no partner
- clip and offset math
- keeps the left half where it is and moves the right half 100 points left
- gives both halves the same size, rotation, crop and picture, so it is one image cut at the fold
- draws a picture on one page only when it does not reach the other
- counts a turned picture by its rotated corners
- is empty for a book without spreads (old drafts are unchanged)
- print halves: fold and bleed
- ends each half at the fold and adds bleed on the outer edges only
- does not grow a picture that stays inside the pair, and scales text with the trim
- moving and sizing
- ...and 25 more

Back to [[Tests map]].
