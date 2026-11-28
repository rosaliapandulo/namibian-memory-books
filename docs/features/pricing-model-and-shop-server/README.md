# Pricing model and shop server

## Name and one-line job
Pricing model and shop server: keeps prices, coupons and gift cards in one shared place, so every visitor sees the same prices and the server, not the browser, decides what an order costs.

## Status
building. Built and tested against a local file store and against SQLite loaded with the real schema. The Cloudflare D1 database `nmb-shop` exists with empty tables, but nothing here has been run against it, and the live site does not run on Cloudflare yet.

## Owner decision
2026-11-28: shared business data (prices, coupons, gift cards) lives in Cloudflare D1 behind server routes, and drafts stay in the browser (`docs/ideas/shared-data-and-local-first-drafts.md`). Prices are shown to visitors only after the admin has entered them. The database was created in the owner's Cloudflare account on 2026-11-28 (`docs/cloudflare-d1.md`).

## Who uses it and where
Every visitor reads prices (product cards, `/pricing`, cart). The admin writes them in Admin, Prices and Coupons and gift cards. Customers send codes from the cart.

## How it works
The price document (sizes, covers, delivery, bulk tiers, gift card amounts) is public to read and admin only to change. Coupons and gift cards are never sent to the browser as a list; the browser asks the server to check one code. The browser keeps an IndexedDB copy as an offline fallback and revalidates it in the background. `placeOrder` prices the cart from the same server document, checks the coupon and gift card again, stores the totals, redeems both after the order is written and undoes the order if a redemption fails. A gift card balance changes only together with a ledger row in one transaction and never goes below zero. A coupon's uses never pass its maximum, and one order counts once per code. Until the admin enters a price, every price function answers "no price" and the site shows none.

## Key files
- `src/lib/pricing/pricing-model.ts`: pure price, discount, coupon and gift card logic.
- `src/lib/pricing/price-store.ts`: the browser store, migration of stored settings, hooks.
- `src/lib/pricing/server-price-adapter.ts`: puts the server in front of the browser copy.
- `src/lib/pricing/price-display.ts`: the text the shop shows, and the labelled test prices.
- `src/lib/shop/store.server.ts`: storage interface, the dev file store and the D1 store.
- `src/lib/shop/api.server.ts`: request handlers and the 20 per minute rate limit.
- `src/lib/shop/admin.server.ts`: who counts as admin on the server.
- `src/lib/shop/runtime.server.ts`: picks the store from the `nmb_shop` binding.
- `src/lib/shop/order-pricing.server.ts`: order pricing and redemption for `placeOrder`.
- `src/routes/api/shop.prices.ts`: `GET` and `PUT` prices.
- `src/routes/api/shop.coupons.check.ts`: check a coupon.
- `src/routes/api/shop.coupons.index.ts`: admin coupons.
- `src/routes/api/shop.gift-cards.check.ts`: check a gift card.
- `src/routes/api/shop.gift-cards.index.ts`: admin gift cards and ledger.
- `src/server.ts`: hands the Cloudflare environment to the stores.
- `cloudflare/schema.sql`: the tables `settings`, `coupons`, `gift_cards`, `gift_card_ledger`, `coupon_redemptions`.
- `src/lib/catalog.ts`: placeholder prices, `PRICES_CONFIRMED` and `SHOW_TEST_PRICES`.
- `docs/shop-server.md`: routes, money rules and how to apply on Cloudflare.
- `docs/cloudflare-d1.md`: the database and what is pending.

## Data and API
Dev server: the git-ignored file `.data/shop/shop.json`. Cloudflare: D1 database `nmb-shop` bound as `nmb_shop`. Browser: IndexedDB database `nmb-settings`. Routes: `GET /api/shop/prices` (public), `PUT /api/shop/prices` (admin), `POST /api/shop/coupons/check` and `POST /api/shop/gift-cards/check` (public, 20 per minute per caller IP, then 429), `GET/PUT/DELETE /api/shop/coupons` and `GET/POST/PATCH /api/shop/gift-cards` (admin). Who is admin: sign-in on means a verified token plus the `has_role` check; preview mode counts the preview user as admin only for requests from the computer that runs the site (see admin-lock-to-local-pc). A role sent by the browser is never trusted.

## Design rules that apply
`docs/design-language.md` section 5 (price tags: tabular numbers, hidden prices render nothing or one muted line).

## Tests
- `src/lib/pricing/pricing-model.test.ts`
- `src/lib/pricing/price-store.test.ts`
- `src/lib/pricing/price-display.test.ts`
- `src/lib/pricing/server-price-adapter.test.ts`
- `src/lib/shop/store.server.test.ts`: both stores, including D1 code on `node:sqlite` with the real schema.
- `src/lib/shop/api.server.test.ts`: routes with plain requests, rate limit.
- `src/lib/shop/admin.server.test.ts`: the admin check.
- `src/lib/shop/order-pricing.server.test.ts`
- `src/lib/branding-pricing.test.ts`
- `src/lib/random-code.test.ts`: gift card codes come from a secure source.

## How to verify
1. Start the dev server with preview mode and delete `.data/shop` for an empty start. Open `/shop`. Must be visible: no prices anywhere.
2. In Admin, Prices, enter a base price for one size and save. Must be visible: "Saved for everyone"; after a reload in a private window, a "From N$" line on the product cards.
3. Create a coupon and a gift card, apply them in the cart (see cart-and-codes). Must be visible: the discount and the new total.
4. Open `http://localhost:8080/api/shop/prices` in the browser. Must be visible: only the price document, no coupons or gift cards.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
No print effect. The price read is one small JSON request; the IndexedDB copy lets pages render without waiting.

## Known limits
- Nothing was run against the live D1 database; apply steps are in `docs/shop-server.md`.
- The rate limit is kept in memory per server process or Worker instance. For a hard limit use a Cloudflare rate limiting rule.
- The admin panel's sync of coupons and gift cards is best effort and one way: turning a card off in the panel does not reach the server yet, and `max_uses` has no field in the panel (use the API).
- A discount has no column of its own; it is written into the order notes line.
- `docs/shop-server.md` still says the cart does not send codes to `placeOrder`; the cart now does (checked in `src/routes/cart.tsx`).
- The non-preview admin path has no automated test since it needs a real Supabase.

## Open questions
- Lovable publish or the owner's own Cloudflare deploy for the live site (`docs/ideas/shared-data-and-local-first-drafts.md`)?
- Should gift card balances stay in the first release?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
