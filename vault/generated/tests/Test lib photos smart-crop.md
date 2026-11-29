---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/photos/smart-crop.test.ts
updated: 2026-11-29
generated: true
---

# smart-crop.test.ts

- File: `src/lib/photos/smart-crop.test.ts`
- Test cases: 9

## Subject

- [[Lib photos smart-crop]]

## What it checks

- smart crop
- measures how much a frame cuts away and when the shapes differ a lot
- downscales to at most 256 px on the long side and never up
- turns a best box into the crop position that centres it (wide photo, square frame)
- slides the vertical position for a tall photo in a square frame
- returns the existing crop format and never changes zoom
- works on the small copy only and runs once per photo and frame shape
- does nothing when the photo already fits the frame
- can be aborted
- gives null when the copy or the search fails

Back to [[Tests map]].
