---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/photos]
path: src/lib/photos/use-photo-sizes.ts
updated: 2026-11-29
generated: true
---

# use-photo-sizes.ts

- File: `src/lib/photos/use-photo-sizes.ts`
- Folder: [[Lib folder photos]]
- Size: 108 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PhotoPixelSizes` | type |  |
| `readPixelSize` | function | Reads a picture's real pixel size (as the browser shows it, so a turned phone photo is the right way round). |
| `loadPhotoSizes` | function | True size of every listed photo, reading the ones not known yet one at a time. |
| `usePhotoSizes` | function | The real pixel size of each photo, read one at a time after the editor has drawn (so a book of 100 large photos is never decoded all at once). |
| `readFileSize` | function | Real pixel size of an original photo file (turned the right way round), or null when the browser cannot read it. |
| `useFileSizes` | function | Pixel sizes of the photos that are actually used in the book, read from the original files, one at a time, only while `enabled` (the order dialog is open). |

## Imports

### Components
- none

### Lib modules
- [[Lib photos prepare]]

Packages: `react`

## Imported by

### Routes
- none

### Other modules
- [[Component book ArrangePanel]]
- [[Component book BookStudio]]
- [[Component book OrderBookDialog]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
