---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/shop]
path: src/lib/shop/finishing-note.ts
updated: 2026-11-29
generated: true
---

# finishing-note.ts

- File: `src/lib/shop/finishing-note.ts`
- Folder: [[Lib folder shop]]
- Size: 52 lines

**Purpose.** The interim way an order records that the customer wants the finishing service: a line in the order notes, written by placeOrder (and by preview orders), next to the discount and tracking lines:...

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `OrderFinishing` | interface | The interim way an order records that the customer wants the finishing service: a line in the order notes, written by placeOrder (and by preview orders), next to the discount and tracking lines:... |
| `parseFinishingNote` | function | The request the server stored in the notes, or null when the customer did not ask. |
| `buildFinishingNote` | function | The line to store, or an empty string when no book asked for the service. |
| `finishingRow` | function | The labelled amount for the order summary, or null when nothing was charged for it. |
| `stripFinishingNote` | function | The customer's own words, without the line the shop added. |
| `designWantsFinishing` | function | True when a saved book design carries the finishing request (set by the order dialog when the customer ticks it). |
| `countFinishingBooks` | function | How many of these book designs asked for the finishing service: one fee each, whatever the number of copies. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- [[Route cart]]
- [[Route orders]]
- [[Route track]]

### Other modules
- [[Component admin OrderDrawer]]
- [[Component site OrderPlaced]]
- [[Lib dev-auth]]
- [[Lib order-proofs order-lookup server]]
- [[Lib orders functions]]
- [[Lib shop order-pricing server]]

## Tests

- [[Test lib shop finishing-note]]

Back to [[Lib index]].
