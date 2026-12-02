---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/phone-sheet-studio.test.tsx
updated: 2026-11-30
generated: true
---

# phone-sheet-studio.test.tsx

- File: `src/components/book/phone-sheet-studio.test.tsx`
- Test cases: 7

## Subject

- [[Component book BookStudio]]
- [[Lib book studio]]

## What it checks

- tool panel as a bottom sheet on phones
- starts closed and hidden from keyboard and screen readers
- a tool tab opens it to half height, with a close button and a taller button
- tapping the same tab again closes it, a different tab keeps it open
- Escape closes it and puts focus back on the tab that opened it
- the close button closes it too
- Escape does nothing while the sheet is already closed
- wide screens keep the side panel
- has no sheet bar, is never inert and ignores tab taps for the sheet

Back to [[Tests map]].
