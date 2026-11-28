---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/typography]
path: src/lib/typography/frame-ops.ts
updated: 2026-11-28
generated: true
---

# frame-ops.ts

- File: `src/lib/typography/frame-ops.ts`
- Folder: [[Lib folder typography]]
- Size: 56 lines

**Purpose.** Small pure helpers the Magazine panel uses to make and change text frames.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `frameDefaults` | function | The fields for `newCoverItem("text", ...)` that make a new frame of this style. |
| `spreadFrameDefaults` | function | A frame across both pages (the spread rule: x and w run 0 to 200). |
| `presetPatch` | function | What changes when a frame gets another style: its size, alignment and any look the customer had set by hand are reset to the new style. |
| `frameFromText` | function | Turns a plain text box into a frame of a style, keeping its words and place. |
| `columnsPatch` | const |  |
| `justifyPatch` | const |  |
| `linkPatch` | const | `next` undefined cuts the link. |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib typography styles]]

## Imported by

### Routes
- none

### Other modules
- [[Component book MagazineSection]]
- [[Lib import to-book]]

## Tests

- [[Test lib typography frame-ops]]

Back to [[Lib index]].
