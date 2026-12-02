---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/types.ts
updated: 2026-11-30
generated: true
---

# types.ts

- File: `src/lib/book/types.ts`
- Folder: [[Lib folder book]]
- Size: 153 lines

**Purpose.** Versioned photo-book design document stored in projects.design (jsonb).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `LayoutId` | type |  |
| `Crop` | interface |  |
| `Slot` | interface |  |
| `PhotoFrame` | interface | Optional per-photo override; absent means use the original template geometry. |
| `CaptionFont` | type |  |
| `CaptionSize` | type |  |
| `CaptionColour` | type |  |
| `CaptionAlign` | type |  |
| `CaptionStyle` | interface | Optional styling for a page caption; absent means the template default. |
| `BookPageData` | interface |  |
| `PageBorder` | interface | Page border: colour is a studio swatch name or any CSS colour; width and inset are percent of the page width. |
| `CoverData` | interface |  |
| `BookDesign` | interface |  |
| `Rect` | interface |  |
| `LayoutDef` | interface |  |
| `TemplateTheme` | interface |  |
| `BookTemplate` | interface |  |
| `RenderImage` | interface | Image info the renderer needs; URLs are short-lived signed URLs. |

## Imports

### Components
- none

### Lib modules
- [[Lib book photo-borders]]
- [[Lib book studio]]

## Imported by

### Routes
- [[Route print]]
- [[Route sample-book]]

### Other modules
- [[Component book ArrangePanel]]
- [[Component book BookPage]]
- [[Component book BookStudio]]
- [[Component book FlipBook]]
- [[Component book LayoutLibrary]]
- [[Component book PhotoElement]]
- [[Component book PhotoFrameControls]]
- [[Component book PhotoQualityBadge]]
- [[Component book PrintSheets]]
- [[Component book ReorganizePages]]
- [[Component book SpreadEditor]]
- [[Component book StudioBook]]
- [[Component site StudioTemplatePreview]]
- [[Component site sample-design]]
- [[Lib book auto-arrange]]
- [[Lib book auto-layout]]
- [[Lib book design-templates]]
- [[Lib book layout-fit]]
- [[Lib book layouts]]
- [[Lib book look-kit]]
- [[Lib book placeholder-words]]
- [[Lib book readable-colour]]
- [[Lib book sample-book-more]]
- [[Lib book sample-book-new]]
- [[Lib book sample-book]]
- [[Lib book sample-images]]
- [[Lib book spread]]
- [[Lib book studio]]
- [[Lib book template-data]]
- [[Lib import contents]]
- [[Lib import to-book]]
- [[Lib photos quality]]
- [[Lib photos smart-crop]]
- [[Lib print geometry]]
- [[Lib print issues]]

## Tests

- [[Test components book kids-text-render]]
- [[Test components book spread-render]]
- [[Test components book text-frame-render]]
- [[Test components book word-import-panel]]

Back to [[Lib index]].
