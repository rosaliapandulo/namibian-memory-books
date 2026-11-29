---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/clipart-search.test.ts
updated: 2026-11-29
generated: true
---

# clipart-search.test.ts

- File: `src/lib/book/clipart-search.test.ts`
- Test cases: 8

## Subject

- [[Lib book studio]]

## What it checks

- clip art search
- shows everything with no query and the all category
- finds a place by a word in its name or tags, ignoring case
- finds a place typed with accents, as it is written in Namibia
- needs every word to match
- finds simple shapes by their related words
- limits to a category
- gives every Namibia piece a category that exists in the category list
- returns nothing for a word that matches nothing

Back to [[Tests map]].
