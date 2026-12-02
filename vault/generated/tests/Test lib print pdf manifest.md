---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/pdf/manifest.test.ts
updated: 2026-11-30
generated: true
---

# manifest.test.ts

- File: `src/lib/print/pdf/manifest.test.ts`
- Test cases: 7

## Subject

- [[Lib print pdf manifest]]

## What it checks

- buildJobTicket
- says it is a draft and lists what the printer must confirm
- describes the trim, the interior and the cover wrap with exact numbers
- carries the same pre-flight issues as checkPrintContract
- reports the text as pictures, not live fonts
- holds no personal data: the JSON has no file names of photos
- flags a sample picture as a serious problem
- preflightSummary
- is plain words

Back to [[Tests map]].
