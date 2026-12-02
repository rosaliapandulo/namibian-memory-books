---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/schema.sql
updated: 2026-11-30
generated: true
---

# Table settings

- Defined in: `cloudflare/schema.sql`
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `key` | TEXT | PRIMARY KEY |
| `value` | TEXT | NOT NULL JSON document |
| `version` | INTEGER | NOT NULL DEFAULT 1 format version, for migrations |
| `updated_at` | TEXT | NOT NULL DEFAULT (datetime('now')) |
| `updated_by` | TEXT | admin who last changed it |

## Code that uses it

- [[Lib shop store server]]

Back to [[Data model]].
