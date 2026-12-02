---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/suggestions]
path: src/lib/suggestions/runtime.server.ts
updated: 2026-11-30
generated: true
---

# runtime.server.ts

- File: `src/lib/suggestions/runtime.server.ts`
- Folder: [[Lib folder suggestions]]
- Size: 20 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Chooses and caches the suggestions store: D1 when the Cloudflare env holds nmb_shop, otherwise the dev file.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `getSuggestionStore` | function |  |
| `suggestionDeps` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop runtime server]]
- [[Lib shop admin server]]
- [[Lib suggestions store server]]
- [[Lib suggestions api server]]

## Imported by

### Routes
- [[API suggestions]]

### Other modules
- none

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
