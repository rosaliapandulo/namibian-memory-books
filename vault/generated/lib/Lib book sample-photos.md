---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/sample-photos.ts
updated: 2026-11-30
generated: true
---

# sample-photos.ts

- File: `src/lib/book/sample-photos.ts`
- Folder: [[Lib folder book]]
- Size: 64 lines

**Purpose.** The sample pictures that template previews use, and which six each template shows (the first is the cover).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SAMPLE_PHOTOS` | const | The sample pictures that template previews use, and which six each template shows (the first is the cover). |
| `SamplePhoto` | type |  |
| `photoUrl` | const | The full-size file, for pages shown large. |
| `thumbUrl` | const | The 640 px WebP copy, for gallery cards. |
| `previewUrlFor` | const | The preview copy of a sample picture URL (`/samples/x.webp` becomes `/samples/thumb/x.webp`). |
| `thumbSize` | const |  |
| `PHOTOS_BY_TEMPLATE` | const | Six pictures per template: the cover first, then five for the inside pages. |
| `COVER_FOCUS_X` | const | Where in the picture the square cover window should sit (percent from the left), so the subject is not cut off. |
| `samplePhotosFor` | function | The pictures for a template's preview. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Component site StudioTemplatePreview]]
- [[Lib book design-templates]]

## Tests

- [[Test lib book template-lineup]]

Back to [[Lib index]].
