---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/schema.sql
updated: 2026-11-28
generated: true
---

# Table gift_cards

- Defined in: `cloudflare/schema.sql`
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `code` | TEXT | PRIMARY KEY stored upper-case, e.g. NMB-XXXX-XXXX-XXXX |
| `initial_cents` | INTEGER | NOT NULL CHECK (initial_cents > 0) |
| `balance_cents` | INTEGER | NOT NULL CHECK (balance_cents >= 0) |
| `active` | INTEGER | NOT NULL DEFAULT 1 |
| `created_at` | TEXT | NOT NULL DEFAULT (datetime('now')) |
| `created_by` | TEXT |  |

## Code that uses it

- [[Lib shop store server]]

Back to [[Data model]].
