---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/catalog-trims.test.ts
updated: 2026-11-29
generated: true
---

# catalog-trims.test.ts

- File: `src/lib/catalog-trims.test.ts`
- Test cases: 8

## Subject

- [[Lib catalog]]
- [[Lib book trims]]

## What it checks

- catalogue sizes for the page shapes
- has a size for every trim, with the trim's own name, dimensions and aspect
- lists the three new children's trims with exact dimensions
- invents no price for the new sizes
- keeps the photo book page rule: 20 to 100 in tens
- takes a page count per kind
- works out the printed pages of a design from its shape and kind
- prices a new size at 0 in the placeholder table, so no price is invented
- still prices the older sizes exactly

Back to [[Tests map]].
