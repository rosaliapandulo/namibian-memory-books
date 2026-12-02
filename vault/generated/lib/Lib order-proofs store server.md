---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/order-proofs]
path: src/lib/order-proofs/store.server.ts
updated: 2026-11-30
generated: true
---

# store.server.ts

- File: `src/lib/order-proofs/store.server.ts`
- Folder: [[Lib folder order-proofs]]
- Size: 200 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Storage behind the payment proof routes.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `D1Like` | export |  |
| `R2Like` | export |  |
| `PROOF_MAX_BYTES` | export |  |
| `PROOF_STATUSES` | export |  |
| `type ProofInfo` | export |  |
| `type ProofStatus` | export |  |
| `PROOFS_PER_ORDER` | const |  |
| `PROOF_MIMES` | const |  |
| `ProofMime` | type |  |
| `NOTE_LIMIT` | const |  |
| `AddProofResult` | type |  |
| `ProofStore` | interface |  |
| `cleanProofName` | function | The uploaded file name is only a label: strip anything that is not plain text and cap its length. |
| `cleanNote` | function |  |
| `makeStorageKey` | function | A key the server makes: order number, random part, extension. |
| `DEFAULT_PROOF_DIR` | const |  |
| `createFileStore` | function |  |
| `createD1Store` | function |  |
| `ProofEnv` | interface |  |
| `createRuntimeStore` | function | The nmb_shop binding present means D1 (and R2 when ORDER_PROOFS is bound); otherwise the dev file store. |

## Imports

### Components
- none

### Lib modules
- [[Lib phone-upload store server]]
- [[Lib order-proofs types]]

Packages: `node:fs`, `node:path`

## Imported by

### Routes
- none

### Other modules
- [[Lib order-proofs api server]]
- [[Lib order-proofs runtime server]]

## Tests

- [[Test lib order-proofs store server]]

Back to [[Lib index]].
