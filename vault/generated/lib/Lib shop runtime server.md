---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/shop]
path: src/lib/shop/runtime.server.ts
updated: 2026-11-30
generated: true
---

# runtime.server.ts

- File: `src/lib/shop/runtime.server.ts`
- Folder: [[Lib folder shop]]
- Size: 29 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Chooses and caches the shop store for this server process.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `setShopEnv` | function |  |
| `getShopEnv` | function | The env the Cloudflare entry handed over (null on the dev server). |
| `getShopStore` | function |  |
| `shopDeps` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop store server]]
- [[Lib shop admin server]]
- [[Lib shop api server]]

## Imported by

### Routes
- [[API shop coupons check]]
- [[API shop coupons index]]
- [[API shop gift-cards check]]
- [[API shop gift-cards index]]
- [[API shop prices]]

### Other modules
- [[Lib order-proofs runtime server]]
- [[Lib orders functions]]
- [[Lib suggestions runtime server]]
- [[Src server]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
