---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/visual-build.test.ts
updated: 2026-11-29
generated: true
---

# visual-build.test.ts

- File: `src/lib/book/visual-build.test.ts`
- Test cases: 17

## Subject

- [[Lib book studio]]
- [[Lib book local-draft]]
- [[Lib dev-auth]]
- [[Lib book trims]]
- [[Lib shop]]
- [[Lib catalog]]

## What it checks

- Autofill and used photos
- fills the front cover first, then empty page slots in strip order
- never moves placed photos, and adds pages until every photo has a place
- says nothing changed when every photo is already in the book
- counts photos on covers, cover elements and pages as used
- Reorganize pages
- moves a picked-up page to the tapped position and keeps every page
- Shop catalogue
- only uses sizes and covers the editor, cart and order code understand
- only lets sizes with a page shape (a trim) be ordered from the editor
- has a children's book product that offers only the shapes that carry one
- Preview mode (sign-in off) cart and orders
- keeps quantity and finish, edits and removes lines
- places an order shaped like a real one and empties the cart
- ...and 12 more

Back to [[Tests map]].
