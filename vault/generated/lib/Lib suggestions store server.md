---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/suggestions]
path: src/lib/suggestions/store.server.ts
updated: 2026-11-30
generated: true
---

# store.server.ts

- File: `src/lib/suggestions/store.server.ts`
- Folder: [[Lib folder suggestions]]
- Size: 133 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Stored suggestions.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `Suggestion` | interface |  |
| `NewSuggestion` | interface |  |
| `SuggestionFilter` | interface |  |
| `SuggestionStore` | interface |  |
| `DEFAULT_SUGGESTIONS_FILE` | const |  |
| `createFileSuggestionStore` | function |  |
| `createD1SuggestionStore` | function |  |
| `createRuntimeSuggestionStore` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop store server]]
- [[Lib suggestions suggest-model]]

Packages: `node:fs`, `node:path`

## Imported by

### Routes
- none

### Other modules
- [[Lib suggestions admin-client]]
- [[Lib suggestions api server]]
- [[Lib suggestions runtime server]]

## Tests

- [[Test lib suggestions store server]]

Back to [[Lib index]].
