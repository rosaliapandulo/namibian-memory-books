---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/photos/prepare.test.ts
updated: 2026-11-30
generated: true
---

# prepare.test.ts

- File: `src/lib/photos/prepare.test.ts`
- Test cases: 6

## Subject

- [[Lib photos prepare]]

## What it checks

- photo preparation
- swaps width and height only for orientations 5 to 8
- keeps the size the browser gives when it already turned the picture (no double turn)
- corrects the size and says it is not upright when the browser does not turn pictures
- treats a photo with no orientation as upright and never asks the browser
- returns null when the picture cannot be decoded and copes with an unreadable orientation
- builds a JPEG that the real exifr reads as the given orientation

Back to [[Tests map]].
