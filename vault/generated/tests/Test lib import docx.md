---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/import/docx.test.ts
updated: 2026-11-29
generated: true
---

# docx.test.ts

- File: `src/lib/import/docx.test.ts`
- Test cases: 15

## Subject

- [[Lib import docx]]

## What it checks

- htmlToDoc
- maps headings, paragraphs, quotes and the title
- drops empty paragraphs and collapses spaces
- decodes entities and keeps real paragraph breaks
- numbers lists and bullets them
- ignores pictures and says so
- flattens tables to one line per row
- keeps footnote text as numbered lines and drops the back arrows
- notes that bold and italic are not kept, and a line break starts a new line
- checkDocxZip
- accepts a real docx and refuses other bytes
- readDocx with the real mammoth
- reads a document built in code: title, headings, text and a picture
- counts words of a longer fixture
- ...and 5 more

Back to [[Tests map]].
