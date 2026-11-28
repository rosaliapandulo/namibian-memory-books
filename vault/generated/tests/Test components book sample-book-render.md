---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/sample-book-render.test.tsx
updated: 2026-11-28
generated: true
---

# sample-book-render.test.tsx

- File: `src/components/book/sample-book-render.test.tsx`
- Test cases: 10

## Subject

- [[Component book StudioBook]]
- [[Lib book studio]]

## What it checks

- renderer: text features used by the sample book
- applies italic, weight, letter spacing and line height to a text box
- draws a scrim behind text (flat or fading) and can anchor the text to the bottom
- sets the first letter large when the box has a drop cap
- draws a rect decoration as a filled block and lets a bleed item reach the trim
- renderer: page extras
- prints the page number in the outer corner and not at all when none is given
- draws a page border
- gives a caption to a layout that has none, at the page's own caption rectangle
- paints a hex page background and switches the default text to a light colour on a dark page
- ignores a background that is not a colour
- shows caption colour ivory on dark

Back to [[Tests map]].
