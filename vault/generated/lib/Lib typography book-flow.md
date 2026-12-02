---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/typography]
path: src/lib/typography/book-flow.ts
updated: 2026-11-30
generated: true
---

# book-flow.ts

- File: `src/lib/typography/book-flow.ts`
- Folder: [[Lib folder typography]]
- Size: 116 lines

**Purpose.** Flow for a whole book: finds every magazine text frame (on pages and on spreads), follows the "continues in" links, and pours each story into its chain.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `FrameView` | interface |  |
| `BookFlow` | type |  |
| `FoundFrame` | interface |  |
| `listFrames` | function | Every text frame in the book, page by page (a spread's items come after the items of its left page). |
| `frameStyle` | function | The style of a frame: its preset, with the item's own size, weight, italic, tracking and leading on top. |
| `frameFont` | function |  |
| `isJustified` | const |  |
| `wantsHyphens` | const | Frames that read better with hyphenation: justified text and columns. |
| `chainsOf` | function | The chains of the book: each is a list of frames, the first holding the story. |
| `buildBookFlow` | function |  |
| `linkTargets` | function | Frames a frame may continue in: any other frame on its page, the other page of its pair, or the spread, that no other frame already feeds and that does not lead back to it. |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book trims]]
- [[Lib typography flow]]
- [[Lib typography styles]]

## Imported by

### Routes
- none

### Other modules
- [[Component book BookTextBlock]]
- [[Component book FlowedFrame]]
- [[Component book MagazineSection]]
- [[Component book ReadToMe]]
- [[Component book SpreadEditor]]
- [[Component book StudioBook]]
- [[Component book WordImportPanel]]
- [[Component book useBookFlow]]
- [[Lib import contents]]
- [[Lib import to-book]]
- [[Lib narration words]]

## Tests

- [[Test lib typography book-flow]]

Back to [[Lib index]].
