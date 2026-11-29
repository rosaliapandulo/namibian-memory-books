---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/narration/recorder.test.ts
updated: 2026-11-29
generated: true
---

# recorder.test.ts

- File: `src/lib/narration/recorder.test.ts`
- Test cases: 9

## Subject

- [[Lib narration recorder]]

## What it checks

- recorder
- picks webm/opus where it exists, falls back to mp4 for Safari, and knows when neither is there
- is feature detected
- says so in plain words when the browser cannot record
- records, stops, measures the length, and lets go of the microphone
- never starts by itself: creating a recorder does not open the microphone
- stops by itself at the page limit and hands the clip over
- cancel throws the recording away and releases the microphone
- reads a loudness from the analyser
- a stop with nothing recording is a plain error

Back to [[Tests map]].
