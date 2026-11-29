---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/import]
path: src/lib/import/contents.ts
updated: 2026-11-29
generated: true
---

# contents.ts

- File: `src/lib/import/contents.ts`
- Folder: [[Lib folder import]]
- Size: 136 lines

**Purpose.** The contents page of a text book (roadmap C2).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `CONTENTS_PREFIX` | const |  |
| `ENTRY_PRESETS` | const | Styles whose frames are listed. |
| `TITLE_PRESET` | const |  |
| `ContentsEntry` | interface |  |
| `ContentsEnv` | interface |  |
| `ContentsResult` | type |  |
| `isContentsItem` | const |  |
| `contentsPageIndex` | const | Index of the page that holds a contents list made here, or -1. |
| `titlePageIndex` | function | Index of the page with the title frame, or -1. |
| `contentsEntries` | function | The headings of the book with their pages (the contents page's own frames are left out). |
| `contentsLine` | function | One line: the title, dots that run to the right edge, the page number. |
| `addContents` | function | Adds a contents page after the title page. |
| `updateContents` | function | Works the page numbers out again from the pages as they are now, and changes only the list this page made. |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book trims]]
- [[Lib book types]]
- [[Lib typography book-flow]]
- [[Lib typography book-styles]]
- [[Lib typography flow]]
- [[Lib import to-book]]

## Imported by

### Routes
- none

### Other modules
- [[Component book BookTextBlock]]

## Tests

- [[Test lib import contents]]

Back to [[Lib index]].
