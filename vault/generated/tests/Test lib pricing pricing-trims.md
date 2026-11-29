---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/pricing/pricing-trims.test.ts
updated: 2026-11-29
generated: true
---

# pricing-trims.test.ts

- File: `src/lib/pricing/pricing-trims.test.ts`
- Test cases: 12

## Subject

- [[Lib pricing pricing-model]]
- [[Lib admin price-draft]]
- [[Lib pricing price-display]]
- [[Lib pricing price-store]]

## What it checks

- price rows for the page shapes
- has one row per size and kind: photo rows keep the size id, a children's row on a photo size is &lt;id>:children
- labels and sizes each row by the pages its base price covers
- prices of new sizes
- shows no price for a size the admin has not priced (a quote)
- prices a children's book from the base at 12 pages plus the extra in proportion to the pages above 12
- uses a separate row for a children's book on a photo size
- still prices the older photo books exactly as before
- adds up a cart that mixes a photo book and a children's book
- the admin's price form and the shop's old prices
- shows an empty row for every new size and kind
- saves a price typed for a new size, and leaves empty rows out
- names the row in a warning
- loads saved prices that were stored before, and keeps the new row ids
- ...and 1 more

Back to [[Tests map]].
