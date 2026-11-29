---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/pricing/server-price-adapter.test.ts
updated: 2026-11-29
generated: true
---

# server-price-adapter.test.ts

- File: `src/lib/pricing/server-price-adapter.test.ts`
- Test cases: 8

## Subject

- [[Lib pricing server-price-adapter]]

## What it checks

- server-backed price adapter
- a visitor with nothing stored sees the admin's prices from the server
- keeps the local copy when the server is down, and says it is not shared
- saving PUTs the prices with the admin's token and syncs coupons and gift cards
- a failed server save (not an admin) falls back to this browser only
- shares the finishing price with every visitor, and a cleared price clears it again
- a first read with nothing stored and the server down is a failed load, not empty prices
- a server that answers with no published prices is a good, empty load
- sends allowEmpty with the PUT only when the update asks for it

Back to [[Tests map]].
