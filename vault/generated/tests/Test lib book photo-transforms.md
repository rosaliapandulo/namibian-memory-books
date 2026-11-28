---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/photo-transforms.test.ts
updated: 2026-11-28
generated: true
---

# photo-transforms.test.ts

- File: `src/lib/book/photo-transforms.test.ts`
- Test cases: 7

## Subject

- [[Lib book studio]]

## What it checks

- independent photo transformations
- crop adjustment and reset preserve the photo frame and neighbouring slots
- preserves legacy cover and page geometry when no overrides exist
- moves and rotates only the selected photograph on the specified page
- corner resizing maintains the frame aspect ratio
- rotated frame corners remain inside page boundaries
- warns when a photo crosses the existing 5% safe area
- replacing a photograph preserves the destination frame

Back to [[Tests map]].
