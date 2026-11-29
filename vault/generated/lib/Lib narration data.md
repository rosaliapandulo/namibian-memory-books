---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/narration]
path: src/lib/narration/data.ts
updated: 2026-11-29
generated: true
---

# data.ts

- File: `src/lib/narration/data.ts`
- Folder: [[Lib folder narration]]
- Size: 46 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `sanitiseNarration` | function | A narration entry that can be played: an audio id and a sensible length. |
| `cleanNarration` | function | Drops entries for pages that no longer exist or that cannot be read. |
| `narrationAudioIds` | const | Every audio id the book refers to. |
| `withPageNarration` | function | The design with this page's narration set (or removed when `entry` is undefined). |
| `withoutNarration` | function | The design without any narration: used for anything that leaves the browser (the audio never does). |
| `hasNarration` | const |  |

## Imports

### Components
- none

### Lib modules
- [[Lib narration types]]

## Imported by

### Routes
- none

### Other modules
- [[Component book FlipBook]]
- [[Lib book cloud-save]]
- [[Lib book local-draft]]
- [[Lib book template-data]]
- [[Lib narration save]]

## Tests

- [[Test components book flip-book-narration]]
- [[Test components book narration-ui]]
- [[Test lib narration narration]]

Back to [[Lib index]].
