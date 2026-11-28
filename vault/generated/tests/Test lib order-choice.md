---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/order-choice.test.ts
updated: 2026-11-28
generated: true
---

# order-choice.test.ts

- File: `src/lib/order-choice.test.ts`
- Test cases: 12

## Subject

- [[Lib order-choice]]

## What it checks

- resolveChoice
- falls back to 20 x 20 cm and matte when nothing is set
- uses the stored choice over defaults
- lets URL params win over the stored choice
- falls through per field: URL size, stored finish
- never goes blank on an unknown stored id, and reports it as missing
- treats a hidden A4 size as invalid
- keeps a valid stored cover and quantity
- clamps a bad quantity to 1
- reports nothing missing when no choice was made at all
- parseStoredChoice
- returns null for junk
- parses an object
- orderableSizes
- ...and 1 more

Back to [[Tests map]].
