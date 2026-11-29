---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/narration]
path: src/lib/narration/save.ts
updated: 2026-11-29
generated: true
---

# save.ts

- File: `src/lib/narration/save.ts`
- Folder: [[Lib folder narration]]
- Size: 31 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `NarrationClip` | type |  |
| `saveNarrationClip` | function | Keeps a page recording: checks the limits, writes the audio to the browser's narration store once, and returns the design with the new entry (the caller commits it, so it is one undo step). |
| `removePageRecording` | const | The design without this page's recording (the audio is cleared later, so Undo still works). |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book local-draft]]
- [[Lib narration data]]
- [[Lib narration limits]]
- [[Lib narration recorder]]
- [[Lib narration types]]

## Imported by

### Routes
- none

### Other modules
- [[Component book NarrationSection]]

## Tests

- [[Test lib narration narration]]

Back to [[Lib index]].
