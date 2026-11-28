---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/shop/api.server.test.ts
updated: 2026-11-28
generated: true
---

# api.server.test.ts

- File: `src/lib/shop/api.server.test.ts`
- Test cases: 14

## Subject

- [[Lib shop api server]]

## What it checks

- prices
- is public to read, empty before the admin saves
- only an admin can save, and the public read never shows coupons or gift cards
- prices: accidental wipe guard
- refuses an empty document over saved prices unless the Reset action says allowEmpty
- still accepts an empty document when nothing is saved yet, and any non-empty one
- finishing price
- is saved by an admin, public to read, and bad amounts are dropped
- coupon check
- returns the discount, and a reason when it fails
- rejects malformed input
- allows 20 checks a minute per caller, then 429, and other callers are unaffected
- gift card check
- returns how much would be used, and a reason for a bad card
- ...and 7 more

Back to [[Tests map]].
