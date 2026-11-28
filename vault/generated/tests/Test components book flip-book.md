---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/flip-book.test.tsx
updated: 2026-11-28
generated: true
---

# flip-book.test.tsx

- File: `src/components/book/flip-book.test.tsx`
- Test cases: 6

## Subject

- [[Lib book studio]]
- [[Component book FlipBook]]
- [[Lib book page-flip-loader]]

## What it checks

- FlipBook
- shows the fallback when the page-turn engine cannot load
- hands the engine every sheet, with hard covers, and starts on the front cover
- pads an odd book with a blank page so spreads pair up
- offers a plain-text list of the pages
- tears the engine down when it is removed
- autoplay with autoStart off shows a Play control and does not start the tour

Back to [[Tests map]].
