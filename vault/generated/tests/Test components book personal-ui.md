---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/personal-ui.test.tsx
updated: 2026-11-28
generated: true
---

# personal-ui.test.tsx

- File: `src/components/book/personal-ui.test.tsx`
- Test cases: 6

## Subject

- [[Component book PinStar]]
- [[Component book QuickRow]]
- [[Component book CollapsibleSection]]
- [[Component book Hint]]
- [[Lib prefs prefs]]

## What it checks

- PinStar
- is a labelled toggle
- QuickRow
- renders nothing when both rows are empty
- shows only the rows that have items and runs the item action
- CollapsibleSection
- is open by default, closes, and remembers
- Hint
- shows after mount, can be closed for good, and obeys hints off
- Don't show hints again turns every hint off, and the switch brings them back

Back to [[Tests map]].
