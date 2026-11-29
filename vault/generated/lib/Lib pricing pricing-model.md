---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/pricing]
path: src/lib/pricing/pricing-model.ts
updated: 2026-11-29
generated: true
---

# pricing-model.ts

- File: `src/lib/pricing/pricing-model.ts`
- Folder: [[Lib folder pricing]]
- Size: 173 lines

**Purpose.** Admin-managed pricing: sizes, covers, delivery, bulk tiers, coupons and gift cards.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SizePrice` | interface |  |
| `CoverPrice` | interface |  |
| `BulkTier` | interface |  |
| `Coupon` | interface |  |
| `GiftCard` | interface |  |
| `PriceSettings` | interface |  |
| `FINISHING_MAX_CENTS` | const | The largest finishing fee the shop accepts, N$ 10 000 in cents: a sanity limit against typing mistakes. |
| `finishingFeeCents` | function | The fee for this many finishing requests (one per book), or null when the admin has set no finishing price. |
| `EMPTY_PRICE_SETTINGS` | const |  |
| `hasAnyPrice` | function |  |
| `PriceLine` | interface |  |
| `priceRowId` | function | The key of a price row in `PriceSettings.sizes`. |
| `PriceRow` | interface |  |
| `PRICE_ROWS` | const | Every price the admin can set, one row per size and kind. |
| `lineUnitCents` | function | Unit price in cents, or null when the admin has not entered every part of it. |
| `bulkDiscountPercent` | function |  |
| `CouponResult` | type |  |
| `applyCoupon` | function |  |
| `newGiftCardCode` | function | Gift cards are redeemable credit, so the codes come from the secure generator by default. |
| `applyGiftCard` | function |  |
| `CartPricing` | interface |  |
| `cartPricing` | function | Order: subtotal, bulk discount, coupon on the discounted amount, finishing service, delivery, then gift card on the total. |

## Imports

### Components
- none

### Lib modules
- [[Lib catalog]]
- [[Lib book trims]]
- [[Lib random-code]]

## Imported by

### Routes
- [[Route cart]]

### Other modules
- [[Component admin CouponsPanel]]
- [[Component admin PriceSettingsPanel]]
- [[Component site ShopBits]]
- [[Lib admin coupon-check]]
- [[Lib admin price-draft]]
- [[Lib pricing price-display]]
- [[Lib pricing price-store]]
- [[Lib shop api server]]
- [[Lib shop order-pricing server]]
- [[Lib shop store server]]

## Tests

- [[Test components admin PriceSettingsPanel loading]]
- [[Test lib pricing pricing-model]]
- [[Test lib pricing pricing-trims]]

Back to [[Lib index]].
