---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/order-proofs/
updated: 2026-11-28
generated: true
---

# Lib folder: order-proofs

- Folder: `src/lib/order-proofs/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib order-proofs api server]] | Request handling for the payment proof routes, free of any router so it can be tested with plain Requests. | 5 | 1 |
| [[Lib order-proofs client]] | Browser side of the payment proof routes (see api.server.ts). | 2 | 1 |
| [[Lib order-proofs order-lookup server]] | Finds an order from the order number and the tracking token in its notes (src/lib/order-proofs/tracking-note.ts). | 2 | 0 |
| [[Lib order-proofs preview-orders]] | Preview-mode orders (sign-in off) live in this browser's storage, not in the database, so the tracking page and the admin read and change them here. | 2 | 1 |
| [[Lib order-proofs runtime server]] | Chooses and caches the proof store for this server process. | 3 | 0 |
| [[Lib order-proofs store server]] | Storage behind the payment proof routes. | 2 | 1 |
| [[Lib order-proofs timeline]] | The plain-words steps an order goes through, for the public tracking page. | 1 | 1 |
| [[Lib order-proofs track functions]] | Exports getTrackedOrder | 1 | 0 |
| [[Lib order-proofs tracking-note]] | The interim way an order's tracking token is kept: a line in the order notes, written when the order is placed: [Tracking: ABCDEFGH2345] The token is the only secret behind the public tracking... | 10 | 1 |
| [[Lib order-proofs types]] | Shared by the browser and the server: no Node imports here. | 2 | 0 |

## Tests in this folder

- [[Test lib order-proofs api server]]
- [[Test lib order-proofs client]]
- [[Test lib order-proofs preview-orders]]
- [[Test lib order-proofs store server]]
- [[Test lib order-proofs timeline]]
- [[Test lib order-proofs tracking-note]]

Back to [[Lib index]].
