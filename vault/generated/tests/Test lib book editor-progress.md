---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/editor-progress.test.ts
updated: 2026-11-30
generated: true
---

# editor-progress.test.ts

- File: `src/lib/book/editor-progress.test.ts`
- Test cases: 8

## Subject

- [[Lib book editor-progress]]

## What it checks

- editorProgress
- counts the cover and the pages that have something on them
- says the cover still needs a photo
- treats a words-only cover as done
- says all pages when they are all filled
- does not count a page that only holds a sample picture
- handles a book with no pages yet
- gives a percentage between 0 and 100
- editorProgress with a sample picture on the cover
- does not count the cover while it still shows a sample picture

Back to [[Tests map]].
