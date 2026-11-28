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
- Test cases: 11

## Subject

- [[Lib shop api server]]

## What it checks

- prices
- is public to read, empty before the admin saves
- only an admin can save, and the public read never shows coupons or gift cards
- coupon check
- returns the discount, and a reason when it fails
- rejects malformed input
- allows 20 checks a minute per caller, then 429, and other callers are unaffected
- gift card check
- returns how much would be used, and a reason for a bad card
- shares the 20 a minute limit so codes cannot be guessed
- admin coupons and gift cards
- refuse everything without an admin
- create, list, edit and delete coupons
- issue a gift card (random code when none is given), read its ledger, disable it
- ...and 2 more

Back to [[Tests map]].
