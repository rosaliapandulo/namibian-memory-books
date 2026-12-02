---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/schema.sql
updated: 2026-11-30
generated: true
---

# Table coupons

- Defined in: `cloudflare/schema.sql`
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `code` | TEXT | PRIMARY KEY stored upper-case |
| `value` | INTEGER | NOT NULL CHECK (value > 0) percent (1-100) or cents |
| `active` | INTEGER | NOT NULL DEFAULT 1 |
| `starts_at` | TEXT |  |
| `ends_at` | TEXT |  |
| `max_uses` | INTEGER | null = unlimited |
| `uses` | INTEGER | NOT NULL DEFAULT 0 |
| `created_at` | TEXT | NOT NULL DEFAULT (datetime('now')) |

## Code that uses it

- [[Lib shop store server]]

Back to [[Data model]].
