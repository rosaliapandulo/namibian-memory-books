---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/import/contents.test.ts
updated: 2026-11-29
generated: true
---

# contents.test.ts

- File: `src/lib/import/contents.test.ts`
- Test cases: 13

## Subject

- [[Lib import contents]]

## What it checks

- contents entries
- lists the chapters with their real pages and leaves out the title page
- also lists section headings and the older headline style, in page order
- a contents line
- runs dots from the title to the page number and ends within one dot of the edge
- shortens a title that is too long and still ends in the number
- addContents
- adds one page after the title page with a heading and a line per chapter, with the numbers of the book as it will be
- takes an empty page from the end so the page count stays
- does not change any other page's content
- refuses a second contents page and a book with no headings, in plain words
- says plainly when the book has no room for the page
- warns when the headings do not all fit on the page
- updateContents
- ...and 3 more

Back to [[Tests map]].
