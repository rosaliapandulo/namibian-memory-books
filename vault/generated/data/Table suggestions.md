---
type: table
area: data
status: generated
tags: [area/data, table, d1]
path: cloudflare/suggestions.sql
updated: 2026-11-29
generated: true
---

# Table suggestions

- Defined in: `cloudflare/suggestions.sql`
- Database: Cloudflare D1 `nmb-shop`

| Column | Type | Details |
| --- | --- | --- |
| `id` | TEXT | PRIMARY KEY |
| `created_at` | TEXT | NOT NULL |
| `text` | TEXT | NOT NULL |
| `query` | TEXT | what the visitor had typed in a search box |
| `email` | TEXT | optional, shown to the admin only |
| `page` | TEXT | page path |
| `panel` | TEXT | editor tool or panel |
| `context` | TEXT | NOT NULL DEFAULT '{}' JSON: template, size, browser family |
| `note` | TEXT |  |

## Code that uses it

- [[Lib suggestions store server]]

Back to [[Data model]].
