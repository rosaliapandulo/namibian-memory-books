---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/styles.contrast.test.ts
updated: 2026-11-29
generated: true
---

# styles.contrast.test.ts

- File: `src/styles.contrast.test.ts`
- Test cases: 5

## Subject

- none

## What it checks

- token set
- keeps the teal ring and exposes teal
- editor rail grows with the text size
- sizes the rail column in rem so a long label such as Backgrounds is not clipped at 130 percent text
- source: the full-screen studio sizes its rail column in rem as well, so the label grows with the text
- warning text on the dark page
- the warning colour itself reads on the dark page and on a tinted pill, because dark mode uses it for warning text
- source: every plain warning text class has a dark variant

Back to [[Tests map]].
