---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/prefs/personal.test.ts
updated: 2026-11-29
generated: true
---

# personal.test.ts

- File: `src/lib/prefs/personal.test.ts`
- Test cases: 14

## Subject

- [[Lib prefs personal]]

## What it checks

- recents
- puts the newest first and removes the older copy
- stores up to 24 and shows 12
- hides items that no longer exist before capping
- copes with damaged data
- updates one kind and keeps the others
- pins
- toggles on and off
- keeps at most 60, dropping the oldest
- copes with damaged data and updates one kind
- collapsed sections
- are open by default
- close, and opening removes the entry
- cope with damaged data
- ...and 4 more

Back to [[Tests map]].
