---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/look-kit.ts
updated: 2026-11-30
generated: true
---

# look-kit.ts

- File: `src/lib/book/look-kit.ts`
- Folder: [[Lib folder book]]
- Size: 80 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `KIT_TEXTURES` | const |  |
| `KitTexture` | type |  |
| `KitRole` | type |  |
| `KitArt` | type | One piece of art. |
| `LookKit` | type |  |
| `LOOK_KITS` | const |  |
| `kitOf` | const | The kit a palette points at, or none (plain pages, exactly as before). |
| `kitArtFor` | const |  |
| `pageKitRole` | const | The role of page `index` (0 = first page): the first page is a start page, then one accent page in every `every`. |
| `markKitPages` | function | The pages with each page's art role set for this kit (or cleared when there is none). |
| `markDataSaver` | function | True when the visitor asked their browser to save data. |

## Imports

### Components
- none

### Lib modules
- [[Lib book types]]
- [[Lib book studio]]

## Imported by

### Routes
- none

### Other modules
- [[Component book DesignGallery]]
- [[Component book KitArt]]
- [[Component book StudioBook]]
- [[Component site sample-design]]
- [[Lib book design-templates]]

## Tests

- [[Test lib book look-kit]]
- [[Test styles contrast]]

Back to [[Lib index]].
