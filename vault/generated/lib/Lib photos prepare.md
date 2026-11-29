---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/photos]
path: src/lib/photos/prepare.ts
updated: 2026-11-29
generated: true
---

# prepare.ts

- File: `src/lib/photos/prepare.ts`
- Folder: [[Lib folder photos]]
- Size: 120 lines

**Purpose.** Photo preparation (roadmap A2b): the real size and turn of a photo file.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PhotoDims` | type |  |
| `PhotoInfo` | type |  |
| `swapsAxes` | const | Orientations 5 to 8 are quarter turns: the stored width is the real height. |
| `correctedSize` | function | Real (upright) size of a picture whose stored size is `stored`. |
| `PrepareDeps` | type |  |
| `readPhotoInfo` | function | Reads orientation and true size of one photo. |
| `withOrientation` | function | Builds a JPEG APP1 (EXIF) segment holding only the orientation. |
| `browserTurnsPictures` | function | Draws a 2 x 1 picture marked "turn a quarter" and checks whether the browser hands back 1 x 2. |
| `photoInfo` | function | `readPhotoInfo` remembered per file object (a photo is read once however many panels ask). |
| `knownPhotoInfo` | const | The info already read for this file, if any (no work). |

## Imports

### Components
- none

### Lib modules
- none

Packages: `exifr`

## Imported by

### Routes
- none

### Other modules
- [[Lib photos use-photo-sizes]]

## Tests

- [[Test lib photos prepare]]

Back to [[Lib index]].
