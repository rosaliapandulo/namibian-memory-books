---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/print-files-panel.test.tsx
updated: 2026-11-30
generated: true
---

# print-files-panel.test.tsx

- File: `src/components/book/print-files-panel.test.tsx`
- Test cases: 6

## Subject

- [[Lib book studio]]
- [[Lib print pdf generate]]
- [[Component book PrintFilesPanel]]

## What it checks

- PrintFilesPanel
- says the files are a draft, summarises the checks and keeps the downloads off until the files exist
- hides the draft notice once the printer has confirmed
- shows progress while working, then offers the three downloads
- shows a plain error and lets the person try again
- lists a serious problem but still allows making the files
- cancel stops the work and returns to the start

Back to [[Tests map]].
