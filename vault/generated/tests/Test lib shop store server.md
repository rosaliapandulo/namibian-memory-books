---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/shop/store.server.test.ts
updated: 2026-11-29
generated: true
---

# store.server.test.ts

- File: `src/lib/shop/store.server.test.ts`
- Test cases: 9

## Subject

- [[Lib shop store server]]

## What it checks

- starts without prices, then returns what the admin saved
- saves coupons upper-case and keeps the use counter when edited
- never lets a coupon pass max_uses, and counts one order once
- stays within max_uses under simultaneous redemptions
- issues a gift card with a ledger row and redeems through the ledger
- cannot take a balance below zero, even in parallel
- does not charge the same order twice and refuses a disabled card
- file store persistence and runtime choice
- keeps data across a restart
- uses D1 when the nmb_shop binding is present, otherwise files

Back to [[Tests map]].
