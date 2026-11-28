# Shared data and local-first drafts

## Problem Statement
How might we let an admin enter prices, coupons and gift cards once, so every visitor sees them (nothing shown until set), while customers' drafts and photos stay fast and safe on their own device.

## Recommended Direction
Two stores, matched to what each holds.
- Shared business data (prices, bulk tiers, coupons, gift cards, settings) lives in Cloudflare D1 behind server functions. src/lib/pricing/pricing-model.ts stays as the pure logic. Visitors read prices through a public endpoint returning only what they need; only an admin can write; coupon and gift-card checks and redemption happen on the server.
- Per-device data stays in the browser: IndexedDB through Dexie with versioned migrations holds drafts, photo blobs and the session index, with navigator.storage.estimate(), QuotaExceededError handling and stale-draft cleanup. localStorage only for tiny UI flags. Auth tokens move to HttpOnly cookies later (separate change).

Live hosting will be Cloudflare; a migration happens once everything is set up.

## Key Assumptions to Validate
- [ ] The live site runs on Cloudflare: deploy the current build to a free account.
- [ ] D1 free-tier limits cover a small shop: check the current published limits.
- [ ] Price reads from the edge are fast on slow Namibian connections: test throttled.
- [ ] The admin role can be checked without Lovable's has_role: decide whether sign-in stays on Lovable.

## MVP Scope
In: D1 tables for prices, bulk tiers and coupons with a public read of prices only; admin-only write form; server-side coupon checking; no prices shown when none are set; Dexie migration of the draft store with quota handling.
Out: gift-card redemption, ChatGPT-driven edits, changing sign-in.

## Not Doing (and Why)
- Prices only in browser storage: cannot be shared between devices.
- Firestore or Netlify: a second platform for no gain on Cloudflare.
- Editing supabase/ or drizzle/: Lovable manages the schema.
- Moving sign-in off Lovable now: large, not needed for prices.

## Open Questions
- Lovable publish or own Cloudflare deploy for live?
- Cloudflare account available (owner must create or log in)?
- Gift-card balances in the MVP?
