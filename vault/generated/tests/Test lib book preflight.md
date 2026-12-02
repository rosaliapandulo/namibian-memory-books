---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/preflight.test.ts
updated: 2026-11-30
generated: true
---

# preflight.test.ts

- File: `src/lib/book/preflight.test.ts`
- Test cases: 10

## Subject

- [[Lib book preflight]]

## What it checks

- preflight tally
- counts every check as ready for a good book
- counts what needs a look and keeps ready plus look equal to the total
- never goes below zero
- preflight
- is clear for a good book and always allows ordering
- groups sample pictures, empty pages and a missing cover photo with the pages to visit
- reports very low resolution photos with the count
- keeps blank-page and thin spine facts as notes, not problems
- says how many photos could not be checked
- never stops an order, whatever is wrong
- uses plain words with no em dashes

Back to [[Tests map]].
