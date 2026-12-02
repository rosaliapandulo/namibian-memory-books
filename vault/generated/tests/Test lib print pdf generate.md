---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/pdf/generate.test.ts
updated: 2026-11-30
generated: true
---

# generate.test.ts

- File: `src/lib/print/pdf/generate.test.ts`
- Test cases: 8

## Subject

- [[Lib print pdf generate]]

## What it checks

- generatePrintFiles
- builds an interior of N pages with exact boxes, and a one page cover with the contract size
- adds blank pages at the end up to the printed count (18 pages print as 20)
- A5 landscape children's book: sheet 216 x 154, cover 428.1 x 154 for a 32 page softcover
- holds one picture at a time and reports progress for 60 pages
- can be cancelled between pages
- puts the draft notice and the job ticket details in place
- sets the cover images with the right size and clips them at the spine
- fileStem
- is safe on any computer

Back to [[Tests map]].
