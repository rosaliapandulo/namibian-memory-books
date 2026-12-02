---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/shop]
path: src/lib/shop/discount-note.ts
updated: 2026-11-30
generated: true
---

# discount-note.ts

- File: `src/lib/shop/discount-note.ts`
- Folder: [[Lib folder shop]]
- Size: 63 lines

**Purpose.** The interim way an order's discounts are kept: a line in the order notes, written by placeOrder: [Discounts applied: bulk discount 500 cents; coupon SPRING -1000 cents; gift card...

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `OrderDiscounts` | interface | The interim way an order's discounts are kept: a line in the order notes, written by placeOrder: [Discounts applied: bulk discount 500 cents; coupon SPRING -1000 cents; gift card... |
| `parseDiscountNote` | function | The discounts the server stored in the notes, or null when there is no such line (or nothing in it). |
| `buildDiscountNote` | function | The same line the server writes, or an empty string when there is nothing to record. |
| `discountRows` | function | Labelled amounts (positive cents) in the order the summary shows them. |
| `stripDiscountNote` | function | The customer's own words, without the line the shop added. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- [[Route cart]]
- [[Route orders]]

### Other modules
- [[Component admin OrderDrawer]]
- [[Component site OrderPlaced]]
- [[Lib dev-auth]]
- [[Lib orders functions]]

## Tests

- [[Test lib shop discount-note]]

Back to [[Lib index]].
