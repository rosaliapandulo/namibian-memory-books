---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/kids-clipart.test.tsx
updated: 2026-11-30
generated: true
---

# kids-clipart.test.tsx

- File: `src/components/book/kids-clipart.test.tsx`
- Test cases: 6

## Subject

- [[Component book NamibiaClipart]]
- [[Component book KidsClipart]]
- [[Lib book kids-clipart]]
- [[Lib book studio]]

## What it checks

- kids clip art
- has 24 pieces, each with a drawing, a name, search words and a unique id
- is a Kids category in the picker, found by everyday words
- keeps every piece under 400 bytes and the whole pack under 24 KB raw and 12 KB gzipped
- draws every piece as shapes in the item colour, and recolours it
- has no stray tokens, no scripts and no ids that could clash when pieces are placed twice
- never fills the whole canvas (no background square) and stays inside it

Back to [[Tests map]].
