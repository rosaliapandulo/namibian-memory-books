---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/pricing/pricing-model.test.ts
updated: 2026-11-28
generated: true
---

# pricing-model.test.ts

- File: `src/lib/pricing/pricing-model.test.ts`
- Test cases: 15

## Subject

- [[Lib pricing pricing-model]]

## What it checks

- admin-entered prices
- shows no price anywhere until the admin has entered one
- prices a line from the admin's size, extra pages and cover
- stays hidden when one part of the price is missing
- bulk discounts
- uses the highest tier reached
- coupons
- takes a percentage or a fixed amount off, never below zero
- rejects unknown, switched-off and not-yet-started codes with a reason
- gift cards
- makes readable codes
- pays up to the balance and reports what is left
- cart pricing
- adds bulk discount, coupon, delivery and gift card in a fixed order
- ...and 7 more

Back to [[Tests map]].
