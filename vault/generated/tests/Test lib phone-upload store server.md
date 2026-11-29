---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/phone-upload/store.server.test.ts
updated: 2026-11-29
generated: true
---

# store.server.test.ts

- File: `src/lib/phone-upload/store.server.test.ts`
- Test cases: 11

## Subject

- [[Lib phone-upload store server]]

## What it checks

- stores a photo and lists it with its bytes
- lists only photos after the given id, in order
- keeps codes apart and does not serve a photo under another code
- reports unknown and expired codes
- stops at 40 photos per code
- refuses a photo over 8 MB
- createSession does not replace a live session
- expire() removes photos after 24 hours and old sessions
- file store on disk
- names files itself (never from the upload) and deletes them on expire
- createRuntimeStore
- uses D1 when the nmb_shop binding is present
- falls back to the file store without a binding

Back to [[Tests map]].
