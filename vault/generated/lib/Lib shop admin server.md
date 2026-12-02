---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/shop]
path: src/lib/shop/admin.server.ts
updated: 2026-11-30
generated: true
---

# admin.server.ts

- File: `src/lib/shop/admin.server.ts`
- Folder: [[Lib folder shop]]
- Size: 44 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Who counts as an administrator for the shop routes.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `previewModeOn` | function |  |
| `PREVIEW_ADMIN_ID` | const |  |
| `previewAdminFor` | function | In preview mode: "admin" for a genuinely local request, "remote" for anything else, "not-preview" when preview is off. |
| `supabaseAdminCheck` | const |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop api server]]
- [[Lib local-request]]

Packages: `@supabase/supabase-js`

## Imported by

### Routes
- none

### Other modules
- [[Lib order-proofs order-lookup server]]
- [[Lib order-proofs runtime server]]
- [[Lib shop runtime server]]
- [[Lib suggestions runtime server]]

## Tests

- [[Test lib shop admin server]]

Back to [[Lib index]].
