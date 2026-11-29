---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/readable-colour.test.ts
updated: 2026-11-29
generated: true
---

# readable-colour.test.ts

- File: `src/lib/book/readable-colour.test.ts`
- Test cases: 9

## Subject

- [[Lib book readable-colour]]

## What it checks

- parseColour
- reads hex, rgb and oklch
- returns null for things it cannot read
- contrast maths
- matches the WCAG definition at the extremes
- readableItemColour
- picks ivory on dark backgrounds and ink on light ones
- keeps ink when the background is unknown
- reaches 3.5 to 1 against every named studio colour
- new text box colour
- is ivory on a dark template cover and ink on a light one
- follows an explicit ink cover colour
- uses the page background on interior pages

Back to [[Tests map]].
