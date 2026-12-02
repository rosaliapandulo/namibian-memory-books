---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/fonts.ts
updated: 2026-11-30
generated: true
---

# fonts.ts

- File: `src/lib/book/fonts.ts`
- Folder: [[Lib folder book]]
- Size: 88 lines

**Purpose.** Registry of the self-hosted fonts (files in public/fonts, rules in src/styles.css).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `FONT_KINDS` | const |  |
| `FontKind` | type |  |
| `PUBLICATION_KINDS` | const |  |
| `PublicationKind` | type |  |
| `FontEntry` | interface |  |
| `FONT_LIBRARY` | const |  |
| `fontById` | function |  |
| `fontStack` | function | A ready-to-use CSS font-family value. |
| `FontSet` | interface |  |
| `fontsForPublication` | function | The suggested fonts for a kind of publication. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Lib print contract]]
- [[Lib typography styles]]

## Tests

- [[Test lib book fonts]]

Back to [[Lib index]].
