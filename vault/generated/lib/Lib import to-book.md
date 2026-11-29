---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/import]
path: src/lib/import/to-book.ts
updated: 2026-11-29
generated: true
---

# to-book.ts

- File: `src/lib/import/to-book.ts`
- Folder: [[Lib folder import]]
- Size: 281 lines

**Purpose.** Word import, step two: pours the paragraphs of a document into the book with the text flow engine.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `ImportOptions` | interface |  |
| `ImportEnv` | interface |  |
| `ImportPlan` | interface |  |
| `isEmptyPage` | function | True when a page holds nothing the customer made: no photo, no words, no clip art or frames. |
| `firstFreePage` | function | Index of the first page after the last page with content (0 when the book is all empty). |
| `toUnits` | function | Cuts the document into units: a title or chapter heading with the words under it. |
| `planImport` | function |  |
| `summaryLine` | function | The question the summary asks, in plain words. |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book trims]]
- [[Lib book types]]
- [[Lib typography flow]]
- [[Lib typography book-flow]]
- [[Lib typography book-styles]]
- [[Lib typography hyphenate]]
- [[Lib import docx]]
- [[Lib import footnotes]]

## Imported by

### Routes
- none

### Other modules
- [[Component book WordImportPanel]]
- [[Lib import contents]]

## Tests

- [[Test lib import to-book]]

Back to [[Lib index]].
