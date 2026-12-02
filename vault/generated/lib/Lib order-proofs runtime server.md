---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/order-proofs]
path: src/lib/order-proofs/runtime.server.ts
updated: 2026-11-30
generated: true
---

# runtime.server.ts

- File: `src/lib/order-proofs/runtime.server.ts`
- Folder: [[Lib folder order-proofs]]
- Size: 30 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Chooses and caches the proof store for this server process.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `getProofStore` | function |  |
| `proofDeps` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop admin server]]
- [[Lib shop runtime server]]
- [[Lib order-proofs api server]]
- [[Lib order-proofs order-lookup server]]
- [[Lib order-proofs store server]]

## Imported by

### Routes
- [[API order-proofs id file]]
- [[API order-proofs id]]
- [[API order-proofs]]

### Other modules
- none

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
