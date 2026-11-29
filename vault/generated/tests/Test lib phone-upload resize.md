---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/phone-upload/resize.test.ts
updated: 2026-11-29
generated: true
---

# resize.test.ts

- File: `src/lib/phone-upload/resize.test.ts`
- Test cases: 4

## Subject

- [[Lib phone-upload resize]]

## What it checks

- resizeForUpload
- shrinks a large photo so its longest side is PHONE_MAX_EDGE_PX
- keeps a small photo at its own size and encodes JPEG at 0.85
- asks the browser to apply the EXIF orientation
- explains clearly when a photo cannot be read (HEIC)

Back to [[Tests map]].
