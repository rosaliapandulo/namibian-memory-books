---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/sample-book.ts
updated: 2026-11-29
generated: true
---

# sample-book.ts

- File: `src/lib/book/sample-book.ts`
- Folder: [[Lib folder book]]
- Size: 166 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SAMPLE_PICTURES` | const | Every picture the sample books use, by short name. |
| `SamplePictureName` | type |  |
| `SAMPLE_CREDIT` | const |  |
| `samplePictureImages` | const |  |
| `SampleBookId` | type |  |
| `SampleBook` | type |  |
| `at` | const | ---------- small helpers shared by the builders ---------- |
| `textItem` | const |  |
| `clip` | const |  |
| `scrim` | const | A fade from clear to dark across the lower part of a full-page photo, so words on top can be read. |
| `pageOf` | function | A page with its layout, photos (each with an optional crop) and any extra fields or items. |
| `border` | const |  |
| `withFrames` | function | Gives photo places their own rectangles (percent of the page), instead of the layout's. |
| `DEADVLEI_BASE` | const | The palette and closing line of the "Deadvlei at Dawn" design (photo-deadvlei in design-templates.ts). |
| `buildNamibiaMagazine` | function | ---------- Book 1: Namibia Sample Magazine (based on the "Deadvlei at Dawn" design) ---------- |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book types]]

## Imported by

### Routes
- none

### Other modules
- [[Lib book sample-book-more]]
- [[Lib book sample-book-new]]
- [[Lib book sample-book-registry]]

## Tests

- [[Test lib book templates-data sample-templates]]
- [[Test lib print contract-invariants]]

Back to [[Lib index]].
