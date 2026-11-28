---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/suggestions]
path: src/lib/suggestions/api.server.ts
updated: 2026-11-28
generated: true
---

# api.server.ts

- File: `src/lib/suggestions/api.server.ts`
- Folder: [[Lib folder suggestions]]
- Size: 76 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Request handling for /api/suggestions, free of any router so it can be tested with plain Requests.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SuggestionDeps` | interface |  |
| `sharedSuggestionLimiter` | const |  |
| `handleSuggestions` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop api server]]
- [[Lib suggestions suggest-model]]
- [[Lib suggestions store server]]

## Imported by

### Routes
- [[API suggestions]]

### Other modules
- [[Lib suggestions runtime server]]

## Tests

- [[Test lib suggestions api server]]

Back to [[Lib index]].
