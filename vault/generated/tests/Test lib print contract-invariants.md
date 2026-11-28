---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/contract-invariants.test.ts
updated: 2026-11-28
generated: true
---

# contract-invariants.test.ts

- File: `src/lib/print/contract-invariants.test.ts`
- Test cases: 5

## Subject

- [[Lib book design-templates]]
- [[Lib book sample-book]]
- [[Lib book sample-book-registry]]
- [[Lib book sample-images]]
- [[Lib book studio]]
- [[Lib print issues]]

## What it checks

- print contract invariants: design templates
- ${t.id} with no photos: only sample pictures may block
- ${t.id} with the customer's photos: nothing blocks
- ${t.id} with a few photos: only sample pictures may block
- print contract invariants: sample books
- ${id} at ${size.id}: no block except the sample pictures' own size
- print contract invariants: the guard itself
- fails when a template is pushed outside the contract

Back to [[Tests map]].
