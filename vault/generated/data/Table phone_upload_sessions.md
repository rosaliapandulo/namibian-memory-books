---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/phone-upload.sql
updated: 2026-11-28
generated: true
---

# Table phone_upload_sessions

- Defined in: `cloudflare/phone-upload.sql` (docs say this file is not yet applied to the live database)
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `code` | TEXT | PRIMARY KEY CHECK (length(code) = 8) |
| `created_at` | INTEGER | NOT NULL |
| `expires_at` | INTEGER | NOT NULL |

## Code that uses it

- [[Lib phone-upload store server]]

Back to [[Data model]].
