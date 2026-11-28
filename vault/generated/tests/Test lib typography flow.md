---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/typography/flow.test.ts
updated: 2026-11-28
generated: true
---

# flow.test.ts

- File: `src/lib/typography/flow.test.ts`
- Test cases: 14

## Subject

- [[Lib typography flow]]

## What it checks

- flowStory
- breaks a story into lines that fit the column
- moves overflow into the next frame, in order, with nothing lost or repeated
- reports what does not fit when nothing is linked
- updates the flow when a frame gets smaller or bigger
- fills columns left to right before the next frame
- breaks a word at a soft hyphen and ends the line with a hyphen
- does not break at a soft hyphen when the whole word fits
- cuts a word that is wider than the column so no text is lost
- starts a paragraph on every line break and leaves a gap between paragraphs
- does not put a paragraph gap at the top of a column
- counts the paragraph gap when it works out how many lines fit
- measures capitals when the font is set in capitals
- copes with an empty story, no frames, and a frame too small for one line
- ...and 1 more

Back to [[Tests map]].
