---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/import/footnotes.test.ts
updated: 2026-11-30
generated: true
---

# footnotes.test.ts

- File: `src/lib/import/footnotes.test.ts`
- Test cases: 9

## Subject

- [[Lib import footnotes]]

## What it checks

- note lines and references
- takes the note lines out, only for numbers used in the words
- marks a reference only when its note exists
- splits marked text into plain and raised pieces, and reads the numbers
- settleNotes
- puts each note on the page of its reference and leaves room for it
- follows a reference that the reserved room pushes to the next page
- moves a note longer than half a page to the next page, whole, and says so
- adds a page when the long note belongs to the last page
- gives a page no more than half its height to notes; the rest carry on
- needs no room when there are no notes

Back to [[Tests map]].
