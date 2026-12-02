---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/print/print-contract.test.ts
updated: 2026-11-30
generated: true
---

# print-contract.test.ts

- File: `src/lib/print/print-contract.test.ts`
- Test cases: 50

## Subject

- [[Lib book print-spec]]
- [[Lib book trims]]
- [[Lib book studio]]
- [[Lib catalog]]
- [[Lib print contract]]
- [[Lib print geometry]]

## What it checks

- print contract values
- is marked unconfirmed and has one bleed that matches the print page default
- holds the shop's trim sizes and page steps as data
- accepts page counts on the steps and rounds the rest up like the shop does
- takes 12, 16, 24 and 32 pages for a children's book on every trim, and only those
- works out the spine from the page count with the stated paper assumption
- works out the cover wrap: back, spine and front with bleed, plus the hardcover wrap
- gives each new trim its own spine and flat cover size
- a children's book on 12 pages has a spine too thin for wording
- lists only self-hosted fonts
- geometry
- effective dpi is pixels used per inch of the placed picture, with the crop zoom
- a photo that touches the trim must fill the bleed too
- rotates a box to find its true reach
- ...and 44 more

Back to [[Tests map]].
