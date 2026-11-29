---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/admin]
path: src/lib/admin/price-draft.ts
updated: 2026-11-29
generated: true
---

# price-draft.ts

- File: `src/lib/admin/price-draft.ts`
- Folder: [[Lib folder admin]]
- Size: 111 lines

**Purpose.** The editable price form (text boxes) and the pure checks around it.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `Draft` | interface |  |
| `toDraft` | function |  |
| `fromDraft` | function |  |
| `Check` | interface |  |
| `validateDraft` | function | Plain-language problems with the form. |
| `Preview` | interface |  |
| `previewFor` | function | What a customer would see for one line, using the shop's own price functions. |

## Imports

### Components
- none

### Lib modules
- [[Lib catalog]]
- [[Lib pricing pricing-model]]
- [[Lib book trims]]
- [[Lib pricing price-display]]

## Imported by

### Routes
- none

### Other modules
- [[Component admin PriceSettingsPanel]]

## Tests

- [[Test lib admin price-draft]]
- [[Test lib pricing pricing-trims]]

Back to [[Lib index]].
