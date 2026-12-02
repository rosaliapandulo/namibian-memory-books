---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/pdf/boxes.test.ts
updated: 2026-11-30
generated: true
---

# boxes.test.ts

- File: `src/lib/print/pdf/boxes.test.ts`
- Test cases: 9

## Subject

- [[Lib print pdf boxes]]

## What it checks

- pageBoxes
- converts mm to points
- keeps a 12 mm marks area outside the bleed
- 20 cm square, 3 mm bleed: exact boxes
- 30 cm square: media is 330 mm
- A5 landscape 210 x 148: media 240 x 178 mm
- A5 portrait 148 x 210, 5 mm bleed
- no bleed: bleed box equals trim box
- every trim keeps trim inside bleed inside media
- sheetMmOf is trim plus bleed on both sides

Back to [[Tests map]].
