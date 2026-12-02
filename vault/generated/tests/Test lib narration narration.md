---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/narration/narration.test.ts
updated: 2026-11-30
generated: true
---

# narration.test.ts

- File: `src/lib/narration/narration.test.ts`
- Test cases: 17

## Subject

- [[Lib narration data]]
- [[Lib narration limits]]
- [[Lib narration timing]]
- [[Lib narration save]]
- [[Lib narration recorder]]
- [[Lib book storage-quota]]

## What it checks

- narration data
- keeps a readable entry and drops one with no audio id or length
- drops word timings that do not make sense but keeps the recording
- removes entries for pages that are gone and says so
- sets and removes a page entry without touching other fields
- old designs with no narration are unchanged by normalizeStudio
- normalizeStudio drops a recording whose page was deleted and keeps the others
- narration limits
- allows 3 minutes per page and refuses longer with a plain message
- counts the whole book against 40 MB, leaving out the page being replaced
- formats a length as minutes and seconds
- saving a clip
- writes the audio once and returns the design with the entry
- refuses an over-long clip, an empty clip and an unknown page without writing
- ...and 8 more

Back to [[Tests map]].
