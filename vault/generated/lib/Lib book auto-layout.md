---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/auto-layout.ts
updated: 2026-11-28
generated: true
---

# auto-layout.ts

- File: `src/lib/book/auto-layout.ts`
- Folder: [[Lib folder book]]
- Size: 178 lines

**Purpose.** Auto layout (roadmap A3): pure and deterministic.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `AutoPhoto` | type |  |
| `AutoStyle` | type |  |
| `AutoSlot` | type |  |
| `AutoPage` | type |  |
| `AutoOptions` | type |  |
| `MAX_CROP_LOSS` | const | The most a photo may be cropped before the layout is marked down hard. |
| `candidatesFor` | function | Every layout worth trying for this group of photos, best first. |
| `bestPageFor` | function | The best single page for exactly these photos (used when a page has to keep a caption area). |
| `autoLayout` | function | Splits photos (kept in the given order) into pages and picks a layout for each. |

## Imports

### Components
- none

### Lib modules
- [[Lib book layouts]]
- [[Lib book types]]
- [[Lib print contract]]
- [[Lib print geometry]]
- [[Lib photos smart-crop]]

Packages: `justified-layout`

## Imported by

### Routes
- none

### Other modules
- [[Lib book auto-arrange]]

## Tests

- [[Test lib book auto-layout]]

Back to [[Lib index]].
