---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/order-proofs/preview-orders.test.ts
updated: 2026-11-29
generated: true
---

# preview-orders.test.ts

- File: `src/lib/order-proofs/preview-orders.test.ts`
- Test cases: 7

## Subject

- [[Lib order-proofs preview-orders]]

## What it checks

- preview orders
- finds an order only with the right number and token
- moves a waiting order to proof received, and leaves a paid one alone
- updates one order and removes by prefix
- copes with broken storage
- placePreviewOrder
- writes a tracking line the tracking page can find, next to the discount line
- records the finishing request in the notes and the tracking page can read it
- keeps the delivery address so the admin order does not read 'Courier to' with nothing after it

Back to [[Tests map]].
