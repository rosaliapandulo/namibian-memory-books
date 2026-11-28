---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/shop/order-pricing.server.test.ts
updated: 2026-11-28
generated: true
---

# order-pricing.server.test.ts

- File: `src/lib/shop/order-pricing.server.test.ts`
- Test cases: 7

## Subject

- [[Lib shop order-pricing server]]

## What it checks

- priceOrder
- returns null while no prices are set (zero totals stay as today)
- prices from the server document with coupon and gift card, then redeems once
- rejects an unknown coupon or gift card instead of ignoring it
- fails the redemption when another order took the balance first
- adds the finishing fee from the server price, never from the browser
- with no finishing price the request is kept as a quote and nothing is added
- when no prices are set at all the order stays a quote and the caller writes the plain request

Back to [[Tests map]].
