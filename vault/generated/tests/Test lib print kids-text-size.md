---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/kids-text-size.test.ts
updated: 2026-11-29
generated: true
---

# kids-text-size.test.ts

- File: `src/lib/print/kids-text-size.test.ts`
- Test cases: 7

## Subject

- [[Lib book design-templates]]
- [[Lib book studio]]
- [[Lib typography kids-styles]]
- [[Lib typography kids-ops]]
- [[Lib print contract]]
- [[Lib print issues]]

## What it checks

- children's minimum text size
- is 14 pt and is data in the print contract
- warns children's text under 14 pt with its own rule, on every children's size, and passes 14 pt
- holds only children's books to it: the same 10 pt text in a photo book passes
- passes every children's style as it is made, on every children's trim
- uses the style's size for a frame that stores no size of its own
- does not trip on the children's story book template, on any children's size
- is explained in plain words in the pre-flight list

Back to [[Tests map]].
