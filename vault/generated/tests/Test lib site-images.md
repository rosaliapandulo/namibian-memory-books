---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/site-images.test.ts
updated: 2026-11-29
generated: true
---

# site-images.test.ts

- File: `src/lib/site-images.test.ts`
- Test cases: 5

## Subject

- [[Lib site-images]]

## What it checks

- site images
- serves the hero at 768 and 1376 wide, declared 1376 by 768
- gives every occasion its own image, none reused from the covers stack
- gives calendars and prints-and-boxes their own tiles
- keeps products on real images
- keeps only WebP in src/assets/site (no JPG masters) and nothing imports the old hero

Back to [[Tests map]].
