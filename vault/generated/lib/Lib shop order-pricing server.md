---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/shop]
path: src/lib/shop/order-pricing.server.ts
updated: 2026-11-29
generated: true
---

# order-pricing.server.ts

- File: `src/lib/shop/order-pricing.server.ts`
- Folder: [[Lib folder shop]]
- Size: 72 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Prices an order from the shared server price document, and checks the coupon and gift card again on the server.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PricedOrder` | interface |  |
| `OrderPricingError` | class |  |
| `priceOrder` | function |  |
| `redeemOrderDiscounts` | function | Counts the coupon use and takes the gift card amount, atomically per item. |

## Imports

### Components
- none

### Lib modules
- [[Lib pricing pricing-model]]
- [[Lib pricing price-store]]
- [[Lib shop store server]]
- [[Lib shop finishing-note]]

## Imported by

### Routes
- none

### Other modules
- [[Lib orders functions]]

## Tests

- [[Test lib shop order-pricing server]]

Back to [[Lib index]].
