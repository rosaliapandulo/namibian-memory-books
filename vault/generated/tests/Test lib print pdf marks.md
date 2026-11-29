---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/pdf/marks.test.ts
updated: 2026-11-29
generated: true
---

# marks.test.ts

- File: `src/lib/print/pdf/marks.test.ts`
- Test cases: 9

## Subject

- [[Lib print pdf marks]]

## What it checks

- cropMarks
- draws 8 marks, two per corner
- every mark is 5 mm long
- starts 2 mm outside the bleed edge, so nothing prints in the bleed
- no mark enters the bleed box and none leaves the media box
- lines up with the trim corners
- with no bleed the marks start 2 mm from the trim
- foldMarks
- is empty for an interior page
- puts a mark above and below each fold, at the fold x
- slugOrigin
- sits under the marks band, left aligned with the trim

Back to [[Tests map]].
