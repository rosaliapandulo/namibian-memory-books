---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/editor-panels.test.ts
updated: 2026-11-28
generated: true
---

# editor-panels.test.ts

- File: `src/lib/book/editor-panels.test.ts`
- Test cases: 9

## Subject

- [[Lib book editor-panels]]

## What it checks

- createPanelLoader
- starts idle and does not import until asked
- goes loading, then ready, and imports only once
- reports an error and tries again on the next load
- preload never throws
- themes gallery
- opens over the editor so the page, tool and undo history stay put
- is a full page only while a cover has not been chosen yet
- open and close leave the step on the editor
- from the photos step it still goes to the full page gallery
- closing the full page gallery goes back to the editor when a cover exists

Back to [[Tests map]].
