---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/local-draft.ts
updated: 2026-11-29
generated: true
---

# local-draft.ts

- File: `src/lib/book/local-draft.ts`
- Folder: [[Lib folder book]]
- Size: 308 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PageLayout` | type | Browser-only draft storage (IndexedDB). |
| `StoredPhoto` | type |  |
| `StoredDraft` | type |  |
| `buildPages` | function | Splits the ordered photos into pages; page i holds layouts[i] photos (default 1). |
| `moveItem` | function |  |
| `StoredDraftRecord` | type | Draft store v2: the draft record holds only small JSON (design, title, photo ids and names). |
| `splitDraft` | function | Splits a draft into the small record and the photo blobs to store separately. |
| `joinDraft` | function | Joins a stored record with its blobs; photos whose blob is missing are dropped. |
| `saveLocalDraft` | function |  |
| `loadLocalDraft` | function |  |
| `DraftSummary` | type |  |
| `hasDraftContent` | const | A draft worth keeping: it has a design or at least one photo. |
| `summarizeDraft` | function |  |
| `referencedAudioIds` | function | Every narration audio id used by these draft records. |
| `referencedPhotoIds` | function | Every photo id used by these draft records. |
| `renamedRecord` | function | A copy of a record under a new name (the cover title and the draft title stay in step). |
| `listDrafts` | function | The book being edited first, then the saved ones, newest first. |
| `startNewDraft` | function | Puts the book being edited away in the list (if it has content) and clears the editing slot. |
| `openSavedDraft` | function | Swaps a saved book into the editing slot; the book that was being edited takes its place in the list. |
| `deleteSavedDraft` | function | Removes a saved book, and the photos nothing else uses. |
| `saveNarrationAudio` | function | Stores a recording. |
| `loadNarrationAudio` | function |  |
| `listNarrationAudioIds` | function | Ids of every stored recording (used by tests and clean-up). |
| `pruneUnusedAudio` | function | Removes recordings that no saved book refers to. |
| `renameSavedDraft` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book storage-quota]]
- [[Lib narration data]]

## Imported by

### Routes
- [[Route books]]
- [[Route create]]
- [[Route print]]
- [[Route themes]]

### Other modules
- [[Component book BookStudio]]
- [[Component book DraftsButton]]
- [[Component book NarrationSection]]
- [[Component book ReadToMe]]
- [[Component book ReorganizePages]]
- [[Lib book cloud-save]]
- [[Lib book studio]]
- [[Lib narration save]]

## Tests

- [[Test lib book local-draft]]
- [[Test lib book visual-build]]

Back to [[Lib index]].
