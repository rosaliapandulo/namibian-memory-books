---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/import]
path: src/lib/import/docx.ts
updated: 2026-11-29
generated: true
---

# docx.ts

- File: `src/lib/import/docx.ts`
- Folder: [[Lib folder import]]
- Size: 218 lines

**Purpose.** Word import, step one: a .docx file (Word, or Google Docs downloaded as .docx) becomes a plain structure of paragraphs.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `ParaKind` | type |  |
| `DocParagraph` | interface |  |
| `DocImport` | interface |  |
| `MAX_DOCX_BYTES` | const |  |
| `MAX_DOCX_WORDS` | const |  |
| `DocxErrorCode` | type |  |
| `DocxError` | class | An error whose message is already plain words for the customer. |
| `UNREADABLE_MESSAGE` | const |  |
| `NO_PICTURES_NOTE` | const |  |
| `formatCount` | const |  |
| `tidyText` | const | Collapses runs of spaces and tabs inside one paragraph and trims it. |
| `htmlToDoc` | function | Turns the simple HTML mammoth makes (headings, paragraphs, lists, quotes, tables, pictures, bold and italic) into paragraphs. |
| `importNotes` | function | Plain notes for the summary: what was left out or changed. |
| `checkDocxZip` | function | Looks inside the zip's table of contents only (nothing is unpacked): is it a Word file, and does it unpack to a sane size? |
| `DocxConverter` | type | Turns the file's bytes into mammoth's HTML. |
| `STYLE_MAP` | const | Word's own names for paragraph styles, mapped to the few kinds the book understands. |
| `mammothConverter` | const | mammoth, loaded on demand. |
| `readDocx` | function | Reads a .docx file. |

## Imports

### Components
- none

### Lib modules
- none

Packages: `mammoth`

## Imported by

### Routes
- none

### Other modules
- [[Component book WordImportPanel]]
- [[Lib import footnotes]]
- [[Lib import to-book]]
- [[Lib typography book-styles]]

## Tests

- [[Test components book word-import-panel]]
- [[Test lib import docx]]

Back to [[Lib index]].
