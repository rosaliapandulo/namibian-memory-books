---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/cloud-save.ts
updated: 2026-11-28
generated: true
---

# cloud-save.ts

- File: `src/lib/book/cloud-save.ts`
- Folder: [[Lib folder book]]
- Size: 237 lines

**Purpose.** Saves the browser draft to the signed-in customer's account so it can be ordered: one `projects` row (design JSON) plus `project_images` rows and private files in the `photos` bucket.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `STUDIO_ORDER_SIZES` | const | The editor lays out square pages, so only square sizes can be ordered from it. |
| `printedPageCount` | function | Printed page count for a design: interior pages rounded up to the next allowed step (unused pages print blank). |
| `blankPagesNote` | function | Plain-language note when the printed book will have blank pages the customer didn't design. |
| `OrderOptions` | type |  |
| `SaveProgress` | type |  |
| `withRetry` | function | Retries a flaky step (slow or dropped connections) with a growing pause. |
| `saveDesignToAccount` | function | Creates or updates the account copy of the draft and returns its project id. |
| `loadAccountProjectIntoDraft` | function | Loads an account copy back into this browser's draft so it can be edited on any device: the design JSON plus every original photo from the private `photos` bucket. |
| `renameAccountProject` | function |  |
| `deleteAccountProject` | function | Deletes a draft book, its photo rows and its private files. |
| `duplicateAccountProject` | function | Makes an editable copy of a saved book: a new draft project with its own copies of every photo file. |

## Imports

### Components
- none

### Lib modules
- [[Lib catalog]]
- [[Lib photos]]
- [[Lib book local-draft]]
- [[Lib book studio]]

### Other files
- [[Src integrations supabase types]]
- [[Src integrations supabase client]]

## Imported by

### Routes
- [[Route books]]
- [[Route cart]]
- [[Route create]]
- [[Route product slug]]
- [[Route themes]]

### Other modules
- [[Component book OrderBookDialog]]

## Tests

- [[Test lib book cloud-save]]
- [[Test lib book visual-build]]

Back to [[Lib index]].
