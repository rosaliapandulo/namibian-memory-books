---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/local-draft.test.ts
updated: 2026-11-28
generated: true
---

# local-draft.test.ts

- File: `src/lib/book/local-draft.test.ts`
- Test cases: 9

## Subject

- [[Lib book local-draft]]

## What it checks

- Editor page arrangement
- puts 1, 2 or 3 photos on each page by its layout, in photo order
- uses one large photo for pages without a chosen layout
- reorders photos
- Draft store v2 split
- keeps photo blobs out of the draft record and joins them back by id
- migrates v1 records that still hold blobs, and drops photos whose blob is gone
- Several books in one browser
- summarises a book by its cover title, then its draft title, then a fallback
- only keeps a book that has a design or a photo
- lists the photos every book still needs, so one book's cleanup never removes another's
- renames the draft and the cover title together

Back to [[Tests map]].
