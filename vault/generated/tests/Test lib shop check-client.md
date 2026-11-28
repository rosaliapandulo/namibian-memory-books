---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/shop/check-client.test.ts
updated: 2026-11-28
generated: true
---

# check-client.test.ts

- File: `src/lib/shop/check-client.test.ts`
- Test cases: 5

## Subject

- [[Lib shop check-client]]

## What it checks

- coupon and gift card checks
- returns the discount the server worked out
- passes on the reason when refused
- says wait a minute on 429
- says it cannot check now when offline or the server fails
- does not call the server for an empty code or nothing to pay

Back to [[Tests map]].
