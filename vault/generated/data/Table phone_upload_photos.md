---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/phone-upload.sql
updated: 2026-11-30
generated: true
---

# Table phone_upload_photos

- Defined in: `cloudflare/phone-upload.sql` (docs say this file is not yet applied to the live database)
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `code` | TEXT | NOT NULL REFERENCES phone_upload_sessions(code) ON DELETE CASCADE |
| `name` | TEXT | NOT NULL |
| `size_bytes` | INTEGER | NOT NULL CHECK (size_bytes > 0 AND size_bytes &lt;= 8388608) |
| `r2_key` | TEXT |  |
| `data` | BLOB | CHECK (data IS NULL OR length(data) &lt;= 8388608) |
| `created_at` | INTEGER | NOT NULL |

## Code that uses it

- [[Lib phone-upload store server]]

Back to [[Data model]].
