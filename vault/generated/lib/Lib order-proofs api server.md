---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/order-proofs]
path: src/lib/order-proofs/api.server.ts
updated: 2026-11-30
generated: true
---

# api.server.ts

- File: `src/lib/order-proofs/api.server.ts`
- Folder: [[Lib folder order-proofs]]
- Size: 175 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Request handling for the payment proof routes, free of any router so it can be tested with plain Requests.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `OrderLookup` | interface | Says whether this order number and token belong together. |
| `ProofDeps` | interface |  |
| `sharedUploadLimiter` | const |  |
| `sharedMissLimiter` | const |  |
| `sniffProof` | function | What the bytes really are. |
| `handleUploadProof` | function |  |
| `handleListProofs` | function |  |
| `handleProofFile` | function |  |
| `handleSetProofStatus` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop api server]]
- [[Lib order-proofs tracking-note]]
- [[Lib order-proofs store server]]

## Imported by

### Routes
- [[API order-proofs id file]]
- [[API order-proofs id]]
- [[API order-proofs]]

### Other modules
- [[Lib order-proofs order-lookup server]]
- [[Lib order-proofs runtime server]]

## Tests

- [[Test lib order-proofs api server]]

Back to [[Lib index]].
