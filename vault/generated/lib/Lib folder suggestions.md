---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/suggestions/
updated: 2026-11-30
generated: true
---

# Lib folder: suggestions

- Folder: `src/lib/suggestions/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib suggestions admin-client]] | Browser side of GET and PATCH /api/suggestions, for the admin console. | 2 | 0 |
| [[Lib suggestions api server]] | Request handling for /api/suggestions, free of any router so it can be tested with plain Requests. | 2 | 1 |
| [[Lib suggestions client]] | Browser side of POST /api/suggestions. | 2 | 1 |
| [[Lib suggestions outbox]] | A small local outbox for suggestions that could not be sent (offline, or the server failed). | 1 | 0 |
| [[Lib suggestions runtime server]] | Chooses and caches the suggestions store: D1 when the Cloudflare env holds nmb_shop, otherwise the dev file. | 1 | 0 |
| [[Lib suggestions store server]] | Stored suggestions. | 3 | 1 |
| [[Lib suggestions suggest-model]] | Pure helpers for "Suggest something": the kinds, validation, cleaning, grouping of similar texts and the per-caller limiter. | 7 | 1 |

## Tests in this folder

- [[Test lib suggestions api server]]
- [[Test lib suggestions client]]
- [[Test lib suggestions store server]]
- [[Test lib suggestions suggest-model]]

Back to [[Lib index]].
