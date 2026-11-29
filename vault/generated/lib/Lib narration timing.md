---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/narration]
path: src/lib/narration/timing.ts
updated: 2026-11-29
generated: true
---

# timing.ts

- File: `src/lib/narration/timing.ts`
- Folder: [[Lib folder narration]]
- Size: 38 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `evenWordTimes` | function | Even word timing: the recording's length is shared between the words in proportion to how many characters each word has. |
| `wordIndexAt` | function | Index of the word being read at this time, or -1 before the first word or when there are no words. |
| `timesFor` | function | Hand-made timings are used when they match the number of words on the page; otherwise the even timing is used, so a page edited after recording never points at the wrong word. |

## Imports

### Components
- none

### Lib modules
- [[Lib narration types]]

## Imported by

### Routes
- none

### Other modules
- [[Component book ReadToMe]]

## Tests

- [[Test lib narration narration]]

Back to [[Lib index]].
