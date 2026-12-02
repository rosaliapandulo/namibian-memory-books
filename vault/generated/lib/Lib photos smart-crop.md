---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/photos]
path: src/lib/photos/smart-crop.ts
updated: 2026-11-30
generated: true
---

# smart-crop.ts

- File: `src/lib/photos/smart-crop.ts`
- Folder: [[Lib folder photos]]
- Size: 112 lines

**Purpose.** Smart crop (roadmap A2b): suggests the best part of a photo for a frame, in the editor's own crop format ({ x, y, zoom } where x and y are the object-position percent).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SMART_CROP_MAX_SIDE` | const |  |
| `SMART_CROP_MIN_RATIO` | const | The frame is "very different" from the photo when one aspect ratio is this much wider than the other. |
| `Box` | type |  |
| `cropLoss` | function | How much of the photo a cover-fit frame cuts away (0 = none, 0.5 = half), at zoom 1. |
| `needsSmartCrop` | function | True when the frame's shape differs enough from the photo's that the choice of crop matters. |
| `boxToCrop` | function | Turns the best box found in a photo into the crop position that puts the middle of that box in the middle of the frame. |
| `SmartCropDeps` | type |  |
| `downscaledSize` | const |  |
| `clearSmartCropCache` | const |  |
| `suggestCrop` | function | Best crop position for one photo in a frame of this aspect ratio. |

## Imports

### Components
- none

### Lib modules
- [[Lib book types]]

Packages: `smartcrop`

## Imported by

### Routes
- none

### Other modules
- [[Component book ArrangePanel]]
- [[Lib book auto-arrange]]
- [[Lib book auto-layout]]

## Tests

- [[Test lib photos smart-crop]]

Back to [[Lib index]].
