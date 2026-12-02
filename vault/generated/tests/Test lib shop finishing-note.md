---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/shop/finishing-note.test.ts
updated: 2026-11-30
generated: true
---

# finishing-note.test.ts

- File: `src/lib/shop/finishing-note.test.ts`
- Test cases: 9

## Subject

- [[Lib shop finishing-note]]

## What it checks

- finishing note
- writes the line with the fee when there is one
- writes a plain yes while the shop has no price (a quote)
- writes nothing when no book asks for it
- reads what it writes
- answers null when the customer did not ask
- cannot be forged by odd numbers
- labels the cart row
- hides the line from the customer's own words
- reads the request from a saved book design, and counts the books that asked

Back to [[Tests map]].
