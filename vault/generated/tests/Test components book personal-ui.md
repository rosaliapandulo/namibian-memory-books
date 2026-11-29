---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/personal-ui.test.tsx
updated: 2026-11-29
generated: true
---

# personal-ui.test.tsx

- File: `src/components/book/personal-ui.test.tsx`
- Test cases: 10

## Subject

- [[Component book PinStar]]
- [[Component book QuickRow]]
- [[Component book CollapsibleSection]]
- [[Component book Hint]]
- [[Lib prefs prefs]]
- [[Component book ClipartPicker]]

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
- ClipartPicker filters
- choosing a category clears a leftover art style so the list is not blank
- a category and style with nothing in it says so, never 'Nothing matches' an empty search
- shows what the collapsed sections hold, so the active filter is never hidden
- ...and 1 more

Back to [[Tests map]].
