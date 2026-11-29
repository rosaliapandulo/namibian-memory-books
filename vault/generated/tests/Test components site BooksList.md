---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/site/BooksList.test.tsx
updated: 2026-11-29
generated: true
---

# BooksList.test.tsx

- File: `src/components/site/BooksList.test.tsx`
- Test cases: 7

## Subject

- [[Component site BooksList]]

## What it checks

- booksViewState
- is loading only while the account list is still loading and nothing is on this device
- shows the empty state when there is no account book and no draft: this was the blank page
- shows the list when there is a draft or an account book
- keeps the draft visible when the account list fails to load
- does not hold the page behind the spinner when a draft is already known
- EmptyState
- has a heading, one plain line and one button link
- DraftRow
- names the book on this device and links back into the editor

Back to [[Tests map]].
