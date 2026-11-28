# Shared shop server (prices, coupons, gift cards)

Fixes TD-001 in `docs/tech-debt-audit.md`: prices, coupons and gift cards no longer live only in the admin's browser.

## What exists

| Piece | File |
| --- | --- |
| Storage interface, file store (dev), D1 store, runtime choice | `src/lib/shop/store.server.ts` |
| Request handlers (no router, tested with plain Requests) | `src/lib/shop/api.server.ts` |
| Admin check | `src/lib/shop/admin.server.ts` |
| Picks the store from the `nmb_shop` binding | `src/lib/shop/runtime.server.ts` (env handed over in `src/server.ts`) |
| Order pricing and redemption | `src/lib/shop/order-pricing.server.ts`, used by `src/lib/orders.functions.ts` |
| Browser side | `src/lib/pricing/server-price-adapter.ts`, wired in `src/lib/pricing/price-store.ts` |
| Routes | `src/routes/api/shop.*.ts` |
| Tables | `cloudflare/schema.sql` (database `nmb-shop`) |

Routes:

- `GET /api/shop/prices` is public. It returns only the price document (sizes, covers, delivery, bulk tiers, gift card amounts), never coupons or gift cards.
- `PUT /api/shop/prices` is admin only. An empty document (no size, cover or delivery price) over saved prices is refused with 409 `would-clear-prices` unless the body also has `allowEmpty: true`.
- `POST /api/shop/coupons/check` takes `{code, amountCents}` and returns `{ok, code, discountCents}` or `{ok:false, reason}`.
- `POST /api/shop/gift-cards/check` takes `{code, dueCents}` and returns `{ok, usedCents, remainingCents}` or `{ok:false, reason}`.
- Both check routes allow 20 calls per minute per caller IP (then 429), so codes cannot be guessed.
- `GET/PUT/DELETE /api/shop/coupons` (delete with `?code=`) and `GET/POST/PATCH /api/shop/gift-cards` (`?ledger=CODE` for a card's ledger) are admin only.

Who is an admin: with sign-in on, the Bearer token is verified with Supabase and the `has_role(userId, 'admin')` RPC must return true (the same check as `notifyOrderStatus`). In preview mode (dev server with `VITE_DISABLE_AUTH=true`, never in a production build) the preview user counts as admin. A role sent by the browser is never trusted.

Money rules: a gift card balance changes only together with a `gift_card_ledger` row, in one transaction (`db.batch`). The balance can never go below zero. A coupon's `uses` can never pass `max_uses`, and one order counts once (`coupon_redemptions` is unique per code and order).

Orders: when the admin has set prices, `placeOrder` prices the cart from the same server document, checks the coupon and gift card again, stores the totals and adds a line `[Discounts applied: ...]` to the order notes (the `orders` table has no discount columns and supabase/ is not edited here), then redeems both after the order is written. If a redemption fails (someone else used the last credit) the order is undone. With no prices set it records zero totals as before. `placeOrder` now accepts optional `coupon` and `giftCardCode`; the cart and checkout screens do not send them yet.

Browser: reads come from the server with the IndexedDB copy as an offline fallback, revalidated in the background. Saving in the admin writes the browser copy, then PUTs the prices and syncs coupons and gift cards to the server. The indicator reads "Saved for everyone" after a server save and "Saved in this browser only for now" otherwise (server unreachable, or not signed in as admin).

## Dev server

Data is kept in the git-ignored `.data/shop/shop.json`. Nothing to set up. Delete the folder to start empty.

## Apply on Cloudflare

1. Create the database once if it does not exist: `wrangler d1 create nmb-shop`.
2. Bind it to the Worker as `nmb_shop` in `wrangler.jsonc` (`d1_databases`, `binding: "nmb_shop"`).
3. Apply the tables: `wrangler d1 execute nmb-shop --remote --file=cloudflare/schema.sql` (safe to repeat, it uses `IF NOT EXISTS`). See also `docs/cloudflare-d1.md`.
4. Make sure the Worker has `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` so the admin check works.
5. Deploy. Nothing else changes: the code chooses D1 when the binding is present.

Nothing in this work was run against the live D1 database. The D1 code is tested against `node:sqlite` loaded with the real `cloudflare/schema.sql`.

## Limits

- The 20 per minute limit is kept in the memory of one server process or Worker instance. Several instances each count separately. For a hard limit use a Cloudflare rate-limiting rule on `/api/shop/*/check`.
- The coupon and gift card sync from the admin panel is best effort and one-way: new and edited coupons, deletions, and new gift cards go up; a gift card's balance on the server is changed only by redemption, never overwritten by the browser; turning a card off or removing it in the panel does not reach the server yet (use `PATCH /api/shop/gift-cards`). `max_uses` has no field in the admin panel yet (use the API).
- Cart and checkout pages still show prices from the browser copy and do not call the check routes or send a coupon to `placeOrder` yet.
- A discount is not stored in its own column (see Orders above).
- If a later step fails after the coupon was counted but the gift card could not be taken, the order is undone but the coupon use is not given back.
- The admin sign-in path (non-preview) is covered by the shared has_role logic but has no automated test, since it needs a real Supabase.
