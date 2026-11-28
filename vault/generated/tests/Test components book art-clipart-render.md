---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/art-clipart-render.test.tsx
updated: 2026-11-28
generated: true
---

# art-clipart-render.test.tsx

- File: `src/components/book/art-clipart-render.test.tsx`
- Test cases: 8

## Subject

- [[Component book NamibiaClipart]]
- [[Component book ArtClipart]]
- [[Component book WildlifeStickers]]
- [[Lib book studio]]
- [[Lib book design-templates]]

## What it checks

- watercolour, line art and sticker clip art
- has a drawing for every registered piece, and no extras
- gives every piece a known category, a name and search words, with unique ids library-wide
- draws every drawn piece as an svg with several shapes
- shows each imported open-licence piece as one image whose file exists
- includes the shared watercolour filter only for watercolour pieces
- keeps line art in the item colour so the colour control still works
- only replaces animals that exist as one-colour pieces with colour stickers
- uses a drawn piece on every Namibian destination cover

Back to [[Tests map]].
