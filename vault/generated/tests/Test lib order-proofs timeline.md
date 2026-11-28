---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/order-proofs/timeline.test.ts
updated: 2026-11-28
generated: true
---

# timeline.test.ts

- File: `src/lib/order-proofs/timeline.test.ts`
- Test cases: 4

## Subject

- [[Lib order-proofs timeline]]

## What it checks

- timeline
- covers every order status except cancelled, in order
- marks done, current and to come
- has no current step when cancelled or unknown
- writes a plain line for every status and a headline

Back to [[Tests map]].
