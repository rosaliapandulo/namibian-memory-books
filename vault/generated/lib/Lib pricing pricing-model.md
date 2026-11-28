---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/pricing]
path: src/lib/pricing/pricing-model.ts
updated: 2026-11-28
generated: true
---

# pricing-model.ts

- File: `src/lib/pricing/pricing-model.ts`
- Folder: [[Lib folder pricing]]
- Size: 127 lines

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
| `EMPTY_PRICE_SETTINGS` | const |  |
| `hasAnyPrice` | function |  |
| `PriceLine` | interface |  |
| `lineUnitCents` | function | Unit price in cents, or null when the admin has not entered every part of it. |
| `bulkDiscountPercent` | function |  |
| `CouponResult` | type |  |
| `applyCoupon` | function |  |
| `newGiftCardCode` | function | Gift cards are redeemable credit, so the codes come from the secure generator by default. |
| `applyGiftCard` | function |  |
| `CartPricing` | interface |  |
| `cartPricing` | function | Order: subtotal, bulk discount, coupon on the discounted amount, delivery, then gift card on the total. |

## Imports

### Components
- none

### Lib modules
- [[Lib catalog]]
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

- [[Test lib pricing pricing-model]]

Back to [[Lib index]].
