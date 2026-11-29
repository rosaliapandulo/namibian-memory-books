---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/book-studio-shell.test.tsx
updated: 2026-11-29
generated: true
---

# book-studio-shell.test.tsx

- File: `src/components/book/book-studio-shell.test.tsx`
- Test cases: 18

## Subject

- [[Component book BookStudio]]
- [[Component book StudioShell]]
- [[Lib book simple-mode]]
- [[Lib book studio]]

## What it checks

- full-screen studio, Simple mode
- starts in Simple mode: four tools and a More group
- More opens Clip art, Borders, Backgrounds, Themes and Product, and closes again
- Show all tools lists every tool, remembers the choice, and can go back
- opens a tool from More and keeps its group open while it is the active tool
- Themes in the rail opens the theme gallery
- the classic shell keeps the old rail
- top bar
- has Back to shop, the book name, the save status, Preview and Add to cart
- Back to shop leaves through onLeave when given
- shows a failed-load warning in full, never cut to a bar
- offers a skip link to the book
- empty cover
- invites a cover photo beside the canvas, not over it
- ...and 11 more

Back to [[Tests map]].
