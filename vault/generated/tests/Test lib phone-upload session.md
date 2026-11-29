---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/phone-upload/session.test.ts
updated: 2026-11-29
generated: true
---

# session.test.ts

- File: `src/lib/phone-upload/session.test.ts`
- Test cases: 5

## Subject

- [[Lib phone-upload session]]

## What it checks

- phone upload session
- makes short codes without look-alike characters
- expires after the time limit
- builds the link the QR code opens, on the same site, with the code only
- resize before upload
- shrinks big photos so the longest side is at most the limit, keeping the shape
- never enlarges a photo

Back to [[Tests map]].
