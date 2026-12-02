---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/import/
updated: 2026-11-30
generated: true
---

# Lib folder: import

- Folder: `src/lib/import/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib import contents]] | The contents page of a text book (roadmap C2). | 1 | 1 |
| [[Lib import docx-fixture]] | Test helper: builds a small, valid .docx in memory with a tiny zip writer (stored entries, no compression), so tests and browser checks need no extra library and no binary files in the repo. | 0 | 0 |
| [[Lib import docx]] | Word import, step one: a .docx file (Word, or Google Docs downloaded as .docx) becomes a plain structure of paragraphs. | 4 | 2 |
| [[Lib import footnotes]] | Footnotes for the text book (roadmap C2). | 3 | 1 |
| [[Lib import to-book]] | Word import, step two: pours the paragraphs of a document into the book with the text flow engine. | 2 | 1 |

## Tests in this folder

- [[Test lib import contents]]
- [[Test lib import docx]]
- [[Test lib import footnotes]]
- [[Test lib import to-book]]

Back to [[Lib index]].
