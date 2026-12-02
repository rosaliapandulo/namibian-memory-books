---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/admin/price-draft.test.ts
updated: 2026-11-30
generated: true
---

# price-draft.test.ts

- File: `src/lib/admin/price-draft.test.ts`
- Test cases: 13

## Subject

- [[Lib admin price-draft]]

## What it checks

- validateDraft
- is quiet for an empty form
- warns when extras are set without a base price
- warns when a cover charge exists but no size has a price
- reports a non-numeric amount as an error
- warns about blank covers and delivery once a base price exists, and flags a bad tier
- round trips test prices with no warnings
- previewFor
- is incomplete with no prices
- uses the real pricing functions with a bulk discount
- finishing service price in the form
- is empty (not offered) until the admin types an amount
- round trips an amount in rand
- clearing the box removes the price
- ...and 2 more

Back to [[Tests map]].
