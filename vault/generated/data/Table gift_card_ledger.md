---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/schema.sql
updated: 2026-11-30
generated: true
---

# Table gift_card_ledger

- Defined in: `cloudflare/schema.sql`
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `code` | TEXT | NOT NULL REFERENCES gift_cards(code) |
| `change_cents` | INTEGER | NOT NULL negative when spent |
| `order_ref` | TEXT |  |
| `note` | TEXT |  |
| `created_at` | TEXT | NOT NULL DEFAULT (datetime('now')) |

## Code that uses it

- [[Lib shop store server]]

Back to [[Data model]].
