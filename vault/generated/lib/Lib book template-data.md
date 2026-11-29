---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/template-data.ts
updated: 2026-11-29
generated: true
---

# template-data.ts

- File: `src/lib/book/template-data.ts`
- Folder: [[Lib folder book]]
- Size: 169 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `TemplateSlot` | type |  |
| `TemplatePage` | type |  |
| `TemplateImage` | type |  |
| `StudioTemplateData` | type | A finished design as plain data: no ids, photos named s1..sN with the URL and credit of each in `images`. |
| `TemplateMeta` | type |  |
| `designToTemplate` | function | Serialise a design (with its photos) into template data. |
| `templateToDesign` | function | Build a design from template data. |
| `templateImages` | const | The sample pictures of a template as the renderer wants them. |
| `normalizeStudio` | function | Check a design that came from outside (a template file, an import) and repair what the renderer cannot draw: unknown layouts become "Photo + caption", the photo slots are made to match the layout,... |

## Imports

### Components
- none

### Lib modules
- [[Lib book design-templates]]
- [[Lib book layouts]]
- [[Lib book sample-images]]
- [[Lib book spread]]
- [[Lib book trims]]
- [[Lib book bubble-geometry]]
- [[Lib book text-panel]]
- [[Lib narration data]]
- [[Lib book studio]]
- [[Lib book types]]

## Imported by

### Routes
- [[Route sample-book]]

### Other modules
- [[Component site StudioTemplatePreview]]
- [[Component site sample-design]]
- [[Lib book design-templates]]
- [[Lib book templates-data childrens-story-book]]
- [[Lib book templates-data family-cookbook]]
- [[Lib book templates-data namibia-sample-magazine]]
- [[Lib book templates-data portrait-gallery]]
- [[Lib book templates-data school-yearbook]]
- [[Lib book templates-data travel-magazine]]

## Tests

- [[Test lib book sample-book-gaps]]
- [[Test lib book sample-templates]]
- [[Test lib book templates-data sample-templates]]
- [[Test lib book trim-migration]]

Back to [[Lib index]].
