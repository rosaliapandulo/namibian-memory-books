---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/shop/
updated: 2026-11-29
generated: true
---

# Lib folder: shop

Shop server: prices, coupons, gift cards (file store in dev, D1 on Cloudflare).

- Folder: `src/lib/shop/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib shop admin server]] | Who counts as an administrator for the shop routes. | 4 | 1 |
| [[Lib shop api server]] | Request handling for the shop routes, free of any router so it can be tested with plain Requests. | 9 | 1 |
| [[Lib shop check-client]] | Browser side of POST /api/shop/coupons/check and /api/shop/gift-cards/check. | 1 | 1 |
| [[Lib shop discount-note]] | The interim way an order's discounts are kept: a line in the order notes, written by placeOrder: [Discounts applied: bulk discount 500 cents; coupon SPRING -1000 cents; gift card... | 6 | 1 |
| [[Lib shop finishing-note]] | The interim way an order records that the customer wants the finishing service: a line in the order notes, written by placeOrder (and by preview orders), next to the discount and tracking lines:... | 9 | 1 |
| [[Lib shop finishing-quote]] | Links that send a quote request for the finishing service when the admin has not set a price. | 1 | 1 |
| [[Lib shop order-pricing server]] | Prices an order from the shared server price document, and checks the coupon and gift card again on the server. | 1 | 1 |
| [[Lib shop runtime server]] | Chooses and caches the shop store for this server process. | 9 | 0 |
| [[Lib shop store server]] | Shared shop data (prices, coupons, gift cards). | 4 | 1 |
| [[Lib shop use-cart-codes]] | Exports CodeState, useCartCodes | 2 | 1 |

## Tests in this folder

- [[Test lib shop admin server]]
- [[Test lib shop api server]]
- [[Test lib shop check-client]]
- [[Test lib shop discount-note]]
- [[Test lib shop finishing-note]]
- [[Test lib shop finishing-quote]]
- [[Test lib shop order-pricing server]]
- [[Test lib shop store server]]
- [[Test lib shop use-cart-codes]]

Back to [[Lib index]].
