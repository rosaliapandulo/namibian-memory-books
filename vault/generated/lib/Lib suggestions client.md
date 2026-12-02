---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/suggestions]
path: src/lib/suggestions/client.ts
updated: 2026-11-30
generated: true
---

# client.ts

- File: `src/lib/suggestions/client.ts`
- Folder: [[Lib folder suggestions]]
- Size: 51 lines

**Purpose.** Browser side of POST /api/suggestions.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SubmitResult` | type |  |
| `KEPT_MESSAGE` | const |  |
| `FULL_MESSAGE` | const |  |
| `FALLBACK_INVALID` | const |  |
| `submitSuggestion` | function |  |
| `flushOutbox` | function | Sends what the outbox holds. |

## Imports

### Components
- none

### Lib modules
- [[Lib suggestions outbox]]
- [[Lib suggestions suggest-model]]

## Imported by

### Routes
- none

### Other modules
- [[Component site SuggestButton]]
- [[Component site SuggestDialog]]

## Tests

- [[Test lib suggestions client]]

Back to [[Lib index]].
