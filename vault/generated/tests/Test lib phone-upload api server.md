---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/phone-upload/api.server.test.ts
updated: 2026-11-30
generated: true
---

# api.server.test.ts

- File: `src/lib/phone-upload/api.server.test.ts`
- Test cases: 16

## Subject

- [[Lib phone-upload api server]]

## What it checks

- create session
- creates a session that lasts 15 minutes
- refuses a code that is not 8 unambiguous characters
- refuses a body that is not JSON
- upload photo
- accepts a raw JPEG, PNG and WebP and lists them
- decides the type from the bytes, not the header
- rejects other file types with 415
- rejects an empty body with 400
- rejects more than 8 MB with 413, by header and by actual size
- returns 404 for unknown or malformed codes and 410 once expired
- stops after 40 photos with 429
- never uses the filename it was given for anything but a cleaned label
- accepts multipart form data with a file field
- ...and 5 more

Back to [[Tests map]].
