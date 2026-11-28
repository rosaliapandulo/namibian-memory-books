---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/design-templates.test.ts
updated: 2026-11-28
generated: true
---

# design-templates.test.ts

- File: `src/lib/book/design-templates.test.ts`
- Test cases: 9

## Subject

- [[Lib book design-templates]]

## What it checks

- Design gallery templates
- offers the 17 designs, each with its own colours (stored-page designs share a colour family on purpose), in all 7...
- applying a design saves its id and keeps the title and every photo
- switching designs keeps photos and title
- placeholder words on apply (templates built from layouts)
- gives a page that has a caption place and no words a short generic caption, once the book has photos
- never replaces words the customer wrote
- adds no words when the book has no photos yet
- never uses the sample captions of the gallery card
- a new book from a template
- shows the plain cover title instead of the template name
- keeps a title the customer typed

Back to [[Tests map]].
