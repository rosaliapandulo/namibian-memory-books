---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/storage-quota.ts
updated: 2026-11-29
generated: true
---

# storage-quota.ts

- File: `src/lib/book/storage-quota.ts`
- Folder: [[Lib folder book]]
- Size: 28 lines

**Purpose.** Storage-full handling for the IndexedDB drafts and photos (browser-storage rules: handle QuotaExceededError, ask for persistent storage).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `isQuotaError` | function | Storage-full handling for the IndexedDB drafts and photos (browser-storage rules: handle QuotaExceededError, ask for persistent storage). |
| `StorageFullError` | class |  |
| `requestPersistence` | function | Ask the browser not to evict the drafts when the device runs low. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- [[Route create]]

### Other modules
- [[Component book NarrationSection]]
- [[Lib book local-draft]]

## Tests

- [[Test lib book storage-quota]]
- [[Test lib narration narration]]

Back to [[Lib index]].
