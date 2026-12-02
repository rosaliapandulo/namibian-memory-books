---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/template-lineup.test.ts
updated: 2026-11-30
generated: true
---

# template-lineup.test.ts

- File: `src/lib/book/template-lineup.test.ts`
- Test cases: 26

## Subject

- [[Lib book design-templates]]
- [[Lib book template-aliases]]
- [[Lib book themes]]
- [[Lib book studio]]
- [[Lib book sample-photos]]
- [[Component site StudioTemplatePreview]]

## What it checks

- the 17 templates
- are exactly the approved line-up, in category order
- have plain names: unique, sentence case, five words at most, no brand words
- have distinct back titles, none blank, and no slogans
- use plain copy: no em dashes, no exclamation marks, no facts the customer did not give
- have six short sample captions each, the first one being the card caption
- include the three new designs, built from stored pages with the existing layouts
- old template ids
- every one of the 31 old ids still finds a template
- turn into the template that replaced them
- every alias points at a real template, and a destination cover keeps its art
- saved books keep their look and are not treated as changed
- a saved book made from the Namibia sample magazine still finds its own pictures
- cover art in the travel designs
- ...and 18 more

Back to [[Tests map]].
