---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/auto-layout.test.ts
updated: 2026-11-29
generated: true
---

# auto-layout.test.ts

- File: `src/lib/book/auto-layout.test.ts`
- Test cases: 11

## Subject

- [[Lib book auto-layout]]

## What it checks

- auto layout
- is deterministic and keeps the owner's order
- places every photo once and fills only slots the layout has
- gives one portrait a layout with a portrait slot and one landscape a landscape slot
- keeps crop under 35 percent for ordinary photo mixes
- picks a pair layout from the orientations
- lays 24 mixed photos out page by page (exact result, mixed style)
- avoids a slot too small for the photo when a bigger-pixel-per-inch choice exists
- uses justified rows for a page of six mixed photos, with no crop and the registry margins
- with requireText only picks layouts that have a caption area
- uses the remembered focal point only when the photo and frame shapes differ a lot
- returns nothing for no photos

Back to [[Tests map]].
