---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/narration-ui.test.tsx
updated: 2026-11-30
generated: true
---

# narration-ui.test.tsx

- File: `src/components/book/narration-ui.test.tsx`
- Test cases: 18

## Subject

- [[Component book NarrationSection]]
- [[Component book ReadToMe]]
- [[Lib book studio]]
- [[Lib typography styles]]
- [[Lib narration data]]
- [[Lib narration recorder]]

## What it checks

- NarrationSection
- is not shown for a photo book
- lists each page with its story and whether it is recorded
- records only after Record is pressed, shows a text Recording state, and keeps the clip on Stop
- says in plain words when the microphone is blocked and records nothing
- explains when this browser cannot record, and disables Record
- deletes a recording as one committed change
- plays a recording through the player and stops on a second press
- ReadToMe
- never plays by itself; the first press starts the recording of the page in view
- pauses and continues, and Space on the book toggles through the handle
- stops when the page in view changes
- marks the word being read with the word timings, and clears it at the end
- highlight and words
- ...and 8 more

Back to [[Tests map]].
