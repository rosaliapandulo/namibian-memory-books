---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/schema.sql
updated: 2026-11-29
generated: true
---

# Table coupon_redemptions

- Defined in: `cloudflare/schema.sql`
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `code` | TEXT | NOT NULL REFERENCES coupons(code) |
| `order_ref` | TEXT | NOT NULL |
| `created_at` | TEXT | NOT NULL DEFAULT (datetime('now')) |

## Code that uses it

- [[Lib shop store server]]

Back to [[Data model]].
