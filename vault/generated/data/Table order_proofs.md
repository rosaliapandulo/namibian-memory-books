---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/order-proofs.sql
updated: 2026-11-30
generated: true
---

# Table order_proofs

- Defined in: `cloudflare/order-proofs.sql`
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `order_ref` | TEXT | NOT NULL CHECK (length(order_ref) BETWEEN 3 AND 40) |
| `created_at` | INTEGER | NOT NULL |
| `file_name` | TEXT | NOT NULL |
| `size` | INTEGER | NOT NULL CHECK (size > 0 AND size &lt;= 8388608) |
| `storage_key` | TEXT | NOT NULL |
| `note` | TEXT | NOT NULL DEFAULT '' |

## Code that uses it

- [[Lib order-proofs store server]]

Back to [[Data model]].
