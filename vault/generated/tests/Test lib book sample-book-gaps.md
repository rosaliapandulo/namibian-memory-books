---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/sample-book-gaps.test.ts
updated: 2026-11-28
generated: true
---

# sample-book-gaps.test.ts

- File: `src/lib/book/sample-book-gaps.test.ts`
- Test cases: 14

## Subject

- [[Lib book studio]]
- [[Lib book sample-images]]
- [[Lib book template-data]]
- [[Lib book page-extras]]

## What it checks

- gap: items may bleed (clampCoverItem)
- keeps the 5 to 95 safe area unless the item bleeds
- gap: page numbers
- numbers pages from 1, outside corners, and skips the first and full-bleed pages
- gap: page background colour
- accepts the five swatches, palette roles and hex or oklch colours, and rejects anything else
- gap: duplicate a page
- inserts a copy after the page with new page and item ids
- gap: sample images never count as customer photos
- recognises sample ids
- studioUsedImageIds ignores them
- replaceStudioPhoto swaps a sample id everywhere (cover, cover items, slots, page items)
- replaceSamplesInOrder fills sample ids slot by slot in order of first appearance and leaves the rest
- stripSampleImages empties every sample slot (for print and cloud save)
- ...and 7 more

Back to [[Tests map]].
