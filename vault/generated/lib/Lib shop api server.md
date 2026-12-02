---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/shop]
path: src/lib/shop/api.server.ts
updated: 2026-11-30
generated: true
---

# api.server.ts

- File: `src/lib/shop/api.server.ts`
- Folder: [[Lib folder shop]]
- Size: 158 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Request handling for the shop routes, free of any router so it can be tested with plain Requests.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `AdminCheck` | type |  |
| `ShopDeps` | interface |  |
| `RateLimiter` | interface | ---- rate limit: 20 checks per minute per caller (kept in memory of this server process / worker isolate) |
| `createRateLimiter` | function |  |
| `sharedLimiter` | const |  |
| `callerIp` | function |  |
| `publicPrices` | function | The public price document: sizes, covers, delivery, bulk tiers, gift card amounts. |
| `handleGetPrices` | function |  |
| `handlePutPrices` | function |  |
| `handleCouponCheck` | function |  |
| `handleGiftCardCheck` | function |  |
| `handleCoupons` | function |  |
| `handleGiftCards` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib pricing pricing-model]]
- [[Lib pricing price-store]]
- [[Lib shop store server]]

## Imported by

### Routes
- [[API shop coupons check]]
- [[API shop coupons index]]
- [[API shop gift-cards check]]
- [[API shop gift-cards index]]
- [[API shop prices]]

### Other modules
- [[Lib order-proofs api server]]
- [[Lib shop admin server]]
- [[Lib shop runtime server]]
- [[Lib suggestions api server]]

## Tests

- [[Test lib shop api server]]

Back to [[Lib index]].
