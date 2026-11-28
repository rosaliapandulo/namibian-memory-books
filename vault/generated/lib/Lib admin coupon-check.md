---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/admin]
path: src/lib/admin/coupon-check.ts
updated: 2026-11-28
generated: true
---

# coupon-check.ts

- File: `src/lib/admin/coupon-check.ts`
- Folder: [[Lib folder admin]]
- Size: 39 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `CouponInput` | interface |  |
| `CouponErrors` | type |  |
| `validateCoupon` | function | Plain-language problems with the new-coupon form; an empty object means it is fine. |
| `blockingErrors` | function | Everything except the "replaces the old one" note stops the coupon being added. |
| `relativeDay` | function | "today", "tomorrow", "in 3 days", "2 days ago" for a date (YYYY-MM-DD or ISO). |

## Imports

### Components
- none

### Lib modules
- [[Lib pricing pricing-model]]
- [[Lib pricing price-display]]

## Imported by

### Routes
- none

### Other modules
- [[Component admin CouponsPanel]]

## Tests

- [[Test lib admin coupon-check]]

Back to [[Lib index]].
