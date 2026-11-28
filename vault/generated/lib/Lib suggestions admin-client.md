---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/suggestions]
path: src/lib/suggestions/admin-client.ts
updated: 2026-11-28
generated: true
---

# admin-client.ts

- File: `src/lib/suggestions/admin-client.ts`
- Folder: [[Lib folder suggestions]]
- Size: 45 lines

**Purpose.** Browser side of GET and PATCH /api/suggestions, for the admin console.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `AdminSuggestion` | type |  |
| `AdminFilter` | interface |  |
| `fetchSuggestions` | function |  |
| `patchSuggestion` | function |  |
| `useNewSuggestionCount` | function | The number on the Overview card. |

## Imports

### Components
- none

### Lib modules
- [[Lib suggestions store server]]
- [[Lib suggestions suggest-model]]

### Other files
- [[Src integrations supabase client]]

Packages: `react`

## Imported by

### Routes
- none

### Other modules
- [[Component admin OverviewPanel]]
- [[Component admin SuggestionsPanel]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
