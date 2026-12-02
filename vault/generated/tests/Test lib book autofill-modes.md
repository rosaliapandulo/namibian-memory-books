---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/autofill-modes.test.ts
updated: 2026-11-30
generated: true
---

# autofill-modes.test.ts

- File: `src/lib/book/autofill-modes.test.ts`
- Test cases: 8

## Subject

- [[Lib book studio]]

## What it checks

- autofill styles
- big photos puts one photo on each added page
- collage puts three or four photos on each added page
- mixed keeps the 1-2-3-2 rhythm
- places every photo exactly once, whatever the style
- re-arrange all photos
- lifts photos off the pages and lays them out again in photo order
- keeps captions, layouts, page count and the cover photo
- does not change the design it was given (so Undo can restore it)
- fill mode leaves existing photos where they are

Back to [[Tests map]].
