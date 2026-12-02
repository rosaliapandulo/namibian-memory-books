---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/auto-arrange.test.ts
updated: 2026-11-30
generated: true
---

# auto-arrange.test.ts

- File: `src/lib/book/auto-arrange.test.ts`
- Test cases: 9

## Subject

- [[Lib book auto-arrange]]

## What it checks

- arrangeDesign (fill)
- places every photo once, in order, and the cover takes the first
- changes layouts of empty pages to suit the photos and keeps page text, colour and clip art
- adds pages two at a time so spreads stay aligned
- never passes MAX_PAGES and reports the photos left over
- fills the empty spots of a page the customer already worked on and leaves its photos alone
- does not change the design it was given
- asks for a smart crop only where the frame is a very different shape
- uses the remembered focal point
- arrangeDesign (rearrange)
- lays all photos out again in photo order, keeping cover photo, captions and page count

Back to [[Tests map]].
