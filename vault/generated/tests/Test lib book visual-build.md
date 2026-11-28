---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/visual-build.test.ts
updated: 2026-11-28
generated: true
---

# visual-build.test.ts

- File: `src/lib/book/visual-build.test.ts`
- Test cases: 16

## Subject

- [[Lib book studio]]
- [[Lib book local-draft]]
- [[Lib dev-auth]]
- [[Lib shop]]
- [[Lib catalog]]
- [[Lib book cloud-save]]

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
- only lets square sizes be ordered from the square editor
- Preview mode (sign-in off) cart and orders
- keeps quantity and finish, edits and removes lines
- places an order shaped like a real one and empties the cart
- Starter pages
- ...and 11 more

Back to [[Tests map]].
