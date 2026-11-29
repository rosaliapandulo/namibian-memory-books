---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/rail-and-outline.test.tsx
updated: 2026-11-29
generated: true
---

# rail-and-outline.test.tsx

- File: `src/components/book/rail-and-outline.test.tsx`
- Test cases: 12

## Subject

- [[Component book TaskOutline]]
- [[Component book RailReorder]]
- [[Lib prefs prefs]]
- [[Lib book simple-mode]]
- [[Lib book task-outlines]]

## What it checks

- TaskOutline
- shows the steps with the current one marked, and Close hides it for now only
- Don't show again stores outline:&lt;id>, and the link always brings it back
- hints off stops the automatic showing but keeps the link
- auto={false} starts as a link only
- tool rail keyboard reordering
- Alt+ArrowDown moves a tab inside its group, announces it and keeps focus
- Alt+ArrowLeft and Right work too, plain arrows do nothing
- says so at the ends and never leaves its group
- a damaged saved order still shows every tab
- gives every tab a grip that is hidden from screen readers, and a shortcut description
- a mouse press that moves less than 6 px is a plain click (no drag, no transform)
- past 6 px it translates the tab once per move, and Escape puts it back with no change
- touch outside the grip never starts a drag, so the rail can still scroll

Back to [[Tests map]].
