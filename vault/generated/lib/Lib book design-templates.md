---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/design-templates.ts
updated: 2026-11-30
generated: true
---

# design-templates.ts

- File: `src/lib/book/design-templates.ts`
- Folder: [[Lib folder book]]
- Size: 375 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `DESIGN_CATEGORIES` | const | Reusable, original design templates: 17 designs, each for one kind of book. |
| `DesignCategory` | type |  |
| `CoverArt` | type | A picture drawn on the cover of a travel template, in place of the photograph: the template keeps its pages and colours. |
| `DesignTemplate` | type |  |
| `DESIGN_TEMPLATES` | const |  |
| `withCoverArt` | function | The template with cover art `artId`: the same template (same id, pages and layouts) with the art on its cover and the art's colour. |
| `getDesignTemplate` | function | A template by id. |
| `getInteriorData` | const | The stored pages behind a template id, old ids included. |
| `selectCoverDesign` | function | New books use template defaults; existing books keep all interior pages and customer content. |
| `hasCustomStyling` | function | True when the customer has changed styling that applying a new template would replace. |
| `designSampleImages` | const | The sample pictures a design points at (ids s1, s2, ...), found through its template. |
| `applyDesignTemplate` | function | Applies a template's colours, fonts and layouts; keeps the title, every placed photo (in order) and captions. |
| `applyLook` | function | "Change look": the colours, fonts, paper texture and corner art of a template with a look kit, on the book as it is. |
| `lookWouldOverwrite` | function | True when changing the look would replace colour or font choices the customer made by hand (so ask first). |

## Imports

### Components
- none

### Lib modules
- [[Lib book trims]]
- [[Lib book studio]]
- [[Lib book types]]
- [[Lib book template-data]]
- [[Lib book sample-images]]
- [[Lib book photo-borders]]
- [[Lib book sample-photos]]
- [[Lib book placeholder-words]]
- [[Lib book template-aliases]]
- [[Lib book templates-data namibia-sample-magazine]]
- [[Lib book templates-data travel-magazine]]
- [[Lib book templates-data portrait-gallery]]
- [[Lib book templates-data childrens-story-book]]
- [[Lib book templates-data family-cookbook]]
- [[Lib book templates-data school-yearbook]]
- [[Lib book look-kit]]

## Imported by

### Routes
- [[Route create]]
- [[Route sample-book]]
- [[Route themes]]

### Other modules
- [[Component book BookStudio]]
- [[Component book DesignGallery]]
- [[Component site SampleBook]]
- [[Component site StudioTemplatePreview]]
- [[Component site TemplateFlipDialog]]
- [[Component site sample-design]]
- [[Lib book template-data]]
- [[Lib book themes]]

## Tests

- [[Test components book art-clipart-render]]
- [[Test components book look-kit-render]]
- [[Test lib book cover-journey]]
- [[Test lib book design-templates]]
- [[Test lib book sample-templates]]
- [[Test lib book template-lineup]]
- [[Test lib book trim-pages]]
- [[Test lib print contract-invariants]]
- [[Test lib print kids-text-size]]
- [[Test styles contrast]]

Back to [[Lib index]].
