---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/import]
path: src/lib/import/docx-fixture.ts
updated: 2026-11-29
generated: true
---

# docx-fixture.ts

- File: `src/lib/import/docx-fixture.ts`
- Folder: [[Lib folder import]]
- Size: 119 lines

**Purpose.** Test helper: builds a small, valid .docx in memory with a tiny zip writer (stored entries, no compression), so tests and browser checks need no extra library and no binary files in the repo.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `crc32` | function |  |
| `zipStored` | function | A zip file with the given entries, stored without compression. |
| `FixtureParagraph` | interface | One paragraph of a fixture: a Word style (Title, Heading1, Heading2, Heading3, Quote, ListBullet) and its text. |
| `FixtureTable` | interface |  |
| `FixtureBlock` | type |  |
| `buildDocx` | function | The bytes of a .docx made of these blocks. |
| `toArrayBuffer` | function | The same bytes as a plain ArrayBuffer (what a file picker gives). |
| `sampleBlocks` | function | A long, repeatable story for tests and browser checks: a title, `chapters` headings and about `words` words, no randomness. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- none

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
