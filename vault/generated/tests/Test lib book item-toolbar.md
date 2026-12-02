---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/item-toolbar.test.ts
updated: 2026-11-30
generated: true
---

# item-toolbar.test.ts

- File: `src/lib/book/item-toolbar.test.ts`
- Test cases: 7

## Subject

- [[Lib book item-toolbar]]

## What it checks

- placeToolbar
- goes below the item, centred, clear of the corner handles
- flips above when there is no room below
- uses the bigger gap above for the turn handle of a photo
- stays inside the area at the left and right edges
- sits just inside the item when neither side has room
- stays above a bottom sheet (the area ends where the sheet starts)
- is hidden when the item is scrolled out of the area

Back to [[Tests map]].
