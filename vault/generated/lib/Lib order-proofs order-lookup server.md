---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/order-proofs]
path: src/lib/order-proofs/order-lookup.server.ts
updated: 2026-11-28
generated: true
---

# order-lookup.server.ts

- File: `src/lib/order-proofs/order-lookup.server.ts`
- Folder: [[Lib folder order-proofs]]
- Size: 65 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Finds an order from the order number and the tracking token in its notes (src/lib/order-proofs/tracking-note.ts).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `TrackedOrder` | interface |  |
| `isPreviewRef` | const |  |
| `tokenMatches` | function | True when the notes of the stored order carry this token. |
| `loadTrackedOrder` | function |  |
| `orderLookup` | const |  |
| `markProofReceived` | function | After a proof arrives: the order moves to "Proof of payment received" so the admin sees it waiting. |

## Imports

### Components
- none

### Lib modules
- [[Lib shop admin server]]
- [[Lib order-proofs api server]]
- [[Lib order-proofs tracking-note]]
- [[Lib shop finishing-note]]

### Other files
- [[Src integrations supabase client server]]

## Imported by

### Routes
- none

### Other modules
- [[Lib order-proofs runtime server]]
- [[Lib order-proofs track functions]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
