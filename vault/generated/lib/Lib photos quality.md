---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/photos]
path: src/lib/photos/quality.ts
updated: 2026-11-30
generated: true
---

# quality.ts

- File: `src/lib/photos/quality.ts`
- Folder: [[Lib folder photos]]
- Size: 79 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `QualityLevel` | type | How well a photo will print where it sits. |
| `PhotoQuality` | type |  |
| `worseQuality` | const |  |
| `qualityFromDpi` | function |  |
| `PhotoSizes` | type |  |
| `qualityOf` | function | Quality of one placed photo: its real placed size in mm (bleed included on the edges that touch the trim) and the crop zoom. |
| `qualityAsFullPage` | function | Quality of a photo that is not placed yet, as if it filled a whole page of this book (the hardest case). |
| `qualityOfPhoto` | function | The worst quality of a photo across every place it is used in the book; falls back to the full-page figure when it is not used. |
| `PlacedQuality` | type |  |
| `pageQualities` | function | Quality of every photo on one interior page, with its frame (percent of the page) so a badge can sit on it. |
| `qualityByPhoto` | function | `qualityOfPhoto` for every photo with a known size, in one pass (use this for a whole photo strip). |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book types]]
- [[Lib print contract]]
- [[Lib print geometry]]

## Imported by

### Routes
- none

### Other modules
- [[Component book BookStudio]]
- [[Component book PhotoQualityBadge]]

## Tests

- [[Test components book photo-quality-badge]]
- [[Test lib photos quality]]

Back to [[Lib index]].
