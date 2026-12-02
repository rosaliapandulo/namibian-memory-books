---
type: index
area: data
status: generated
tags: [area/data, index]
path: "cloudflare/schema.sql, drizzle/schema.ts"
updated: 2026-11-30
generated: true
---

# Data model

There are three places data lives. See [[01 Architecture]] and [[04 Shop, prices and orders]].

## 1. Cloudflare D1 (our own server data)

Database `nmb-shop`. Money is whole cents. Schema files: `cloudflare/order-proofs.sql`, `cloudflare/phone-upload.sql`, `cloudflare/schema.sql`, `cloudflare/suggestions.sql`.

| Table | Columns | File |
| --- | --- | --- |
| [[Table order_proofs]] | id, order_ref, created_at, file_name, size, storage_key, note | `cloudflare/order-proofs.sql` |
| [[Table phone_upload_sessions]] | code, created_at, expires_at | `cloudflare/phone-upload.sql` |
| [[Table phone_upload_photos]] | id, code, name, size_bytes, r2_key, data, created_at | `cloudflare/phone-upload.sql` |
| [[Table settings]] | key, value, version, updated_at, updated_by | `cloudflare/schema.sql` |
| [[Table coupons]] | code, value, active, starts_at, ends_at, max_uses, uses, created_at | `cloudflare/schema.sql` |
| [[Table gift_cards]] | code, initial_cents, balance_cents, active, created_at, created_by | `cloudflare/schema.sql` |
| [[Table gift_card_ledger]] | id, code, change_cents, order_ref, note, created_at | `cloudflare/schema.sql` |
| [[Table coupon_redemptions]] | id, code, order_ref, created_at | `cloudflare/schema.sql` |
| [[Table suggestions]] | id, created_at, text, query, email, page, panel, context, note | `cloudflare/suggestions.sql` |

## 2. Supabase (managed by Lovable, read only here)

`drizzle/schema.ts` is intentionally blank (it says "auto-generated and intentionally left blank"). The real tables (orders, projects, profiles, roles and so on) live in Supabase and are changed only by Lovable. Do not add or edit `supabase/` or `drizzle/`.

## 3. In the browser

Drafts and original photos sit in IndexedDB; small flags in localStorage. See [[03 Editor and book model]]. The admin price copy is a fallback for the shop server (see [[04 Shop, prices and orders]]).

Back to [[Generated index]].
