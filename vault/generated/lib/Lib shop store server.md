---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/shop]
path: src/lib/shop/store.server.ts
updated: 2026-11-28
generated: true
---

# store.server.ts

- File: `src/lib/shop/store.server.ts`
- Folder: [[Lib folder shop]]
- Size: 241 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Shared shop data (prices, coupons, gift cards).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PriceDocument` | type |  |
| `StoredCoupon` | interface |  |
| `StoredGiftCard` | interface |  |
| `LedgerRow` | interface |  |
| `RedeemCardResult` | type |  |
| `RedeemCouponResult` | type |  |
| `ShopStore` | interface |  |
| `normCode` | const |  |
| `DEFAULT_SHOP_DIR` | const |  |
| `createFileShopStore` | function |  |
| `D1Statement` | interface |  |
| `D1Like` | interface |  |
| `createD1ShopStore` | function |  |
| `ShopEnv` | interface |  |
| `createRuntimeShopStore` | function |  |
| `toCardForPricing` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib pricing pricing-model]]

Packages: `node:fs`, `node:path`

## Imported by

### Routes
- none

### Other modules
- [[Lib shop api server]]
- [[Lib shop order-pricing server]]
- [[Lib shop runtime server]]
- [[Lib suggestions store server]]

## Tests

- [[Test lib shop store server]]

Back to [[Lib index]].
