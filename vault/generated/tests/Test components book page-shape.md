---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/page-shape.test.tsx
updated: 2026-11-29
generated: true
---

# page-shape.test.tsx

- File: `src/components/book/page-shape.test.tsx`
- Test cases: 11

## Subject

- [[Component book page-shape]]

## What it checks

- page shape in the renderer
- draws square pages when nothing says otherwise, exactly as every older book was
- draws a page and a cover ${t.id} at ${t.widthMm} x ${t.heightMm} mm
- falls back to a square for an unknown shape
- print sheets for each trim
- ${t.id}: every sheet is the trim plus 3 mm bleed on each side, and the page rule says so
- a picture across the fold on a landscape page grows into the bleed by the right share on each axis
- the shape choice with a drawn outline
- draws every outline to one scale: a 30 cm square fills the box, the others are smaller and keep their ratio
- shows a choice for each shape with its name and size, and tells the page which one was picked
- offers photo books only the two square shapes they have
- layouts stay usable on a landscape and a portrait page
- finds exactly the layouts that turn into slivers: four across on A5 portrait and four stacked on A5 landscape
- every other layout works on every trim, including the 15 cm square
- ...and 1 more

Back to [[Tests map]].
