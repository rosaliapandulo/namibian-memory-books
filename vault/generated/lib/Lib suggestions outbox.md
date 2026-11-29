---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/suggestions]
path: src/lib/suggestions/outbox.ts
updated: 2026-11-29
generated: true
---

# outbox.ts

- File: `src/lib/suggestions/outbox.ts`
- Folder: [[Lib folder suggestions]]
- Size: 45 lines

**Purpose.** A small local outbox for suggestions that could not be sent (offline, or the server failed).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `OUTBOX_KEY` | const |  |
| `OUTBOX_MAX` | const |  |
| `readOutbox` | function |  |
| `addToOutbox` | function | Keeps one more suggestion. |
| `replaceOutbox` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib suggestions suggest-model]]

## Imported by

### Routes
- none

### Other modules
- [[Lib suggestions client]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
