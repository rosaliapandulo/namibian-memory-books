---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/prefs/rail.test.ts
updated: 2026-11-28
generated: true
---

# rail.test.ts

- File: `src/lib/prefs/rail.test.ts`
- Test cases: 16

## Subject

- [[Lib prefs rail]]

## What it checks

- applyOrder
- returns the defaults when nothing is saved
- applies a saved order
- ignores unknown ids and repeats
- appends new tabs and restores missing ones
- survives damaged data and never loses a tab
- is a permutation for a damaged stored value read through parsePrefs
- moving
- moves down and up by one
- does nothing at the ends
- keeps other groups where they are
- works when groups are interleaved
- clamps the index and ignores unknown ids
- reports position and order inside a group
- ...and 6 more

Back to [[Tests map]].
