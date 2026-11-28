# Shared database (Cloudflare D1)

Created 28 Nov 2026 in the owner's Cloudflare account.

| | |
|---|---|
| Database | `nmb-shop` |
| Region | Western Europe (closest to Namibia) |
| Database id | `ae83b238-69cf-45d9-a64e-79ef2bf30020` |
| Schema | `cloudflare/schema.sql` (settings, coupons, gift_cards, gift_card_ledger, coupon_redemptions) |

## What is stored here
- **Prices** (one JSON document in `settings`, key `price-settings`): public to read, admin-only to change.
- **Coupons and gift cards:** checked and changed on the server only. A gift-card balance changes only through a ledger row, so any balance can be explained.

## Status
The tables exist and are empty. Nothing in the site reads or writes them yet: prices are still kept in the admin's own browser (`src/lib/pricing/price-store.ts`). Connecting it needs the live site to run on Cloudflare with this database bound as `nmb_shop`; until the move, the browser store stays in use.

## Next steps
1. A server function that reads `price-settings` for every visitor and lets an admin save it (the admin check must run on the server).
2. Server-side coupon and gift-card checking and redemption, used by `placeOrder` so order totals match what the customer saw (tech-debt TD-001).
3. A `price-store` adapter that talks to these functions instead of IndexedDB (the adapter seam already exists).

## Running commands
`npx wrangler d1 execute nmb-shop --remote --command "<SQL>"` (needs `npx wrangler login` once on the machine).

## Pending SQL (not applied)
- `cloudflare/phone-upload.sql`: tables `phone_upload_sessions` and `phone_upload_photos` for the phone upload relay (see `docs/phone-upload-relay.md`). **Not applied** to the live database. Apply with `npx wrangler d1 execute nmb-shop --remote --file cloudflare/phone-upload.sql` when the site runs on Cloudflare.
- `cloudflare/order-proofs.sql`: table `order_proofs` for payment proof uploads (see `docs/features/payment-proof-and-tracking/README.md`). **Not applied** to the live database. The files go to an R2 bucket bound as `ORDER_PROOFS`, which does not exist yet. Apply with `npx wrangler d1 execute nmb-shop --remote --file cloudflare/order-proofs.sql` when the site runs on Cloudflare.
- `cloudflare/suggestions.sql`: table `suggestions` for "Suggest something" (see `docs/features/suggest-something/README.md`). **Not applied** to the live database. Apply with `npx wrangler d1 execute nmb-shop --remote --file cloudflare/suggestions.sql` when the site runs on Cloudflare.
