---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/order-proofs]
path: src/lib/order-proofs/client.ts
updated: 2026-11-30
generated: true
---

# client.ts

- File: `src/lib/order-proofs/client.ts`
- Folder: [[Lib folder order-proofs]]
- Size: 94 lines

**Purpose.** Browser side of the payment proof routes (see api.server.ts).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PROOF_MAX_BYTES` | export |  |
| `ProofInfo` | export |  |
| `ProofStatus` | export |  |
| `ACCEPTED_TEXT` | const |  |
| `checkProofFile` | function | First look in the browser; the server checks the real bytes again. |
| `ProofError` | class |  |
| `messageFor` | const |  |
| `uploadProof` | function | Sends one file. |
| `listProofs` | function |  |
| `proofFileUrl` | const | Link to one file. |
| `adminListProofs` | function |  |
| `adminProofBlobUrl` | function | The file as an object URL, fetched with the administrator's sign-in (a plain image tag cannot send it). |
| `adminSetProofStatus` | function |  |
| `PROOF_STATUS_LABEL` | const | Plain words for a proof's state. |

## Imports

### Components
- none

### Lib modules
- [[Lib order-proofs types]]
- [[Lib dev-auth]]

### Other files
- [[Src integrations supabase client]]

## Imported by

### Routes
- none

### Other modules
- [[Component admin ProofsList]]
- [[Component site ProofDropzone]]

## Tests

- [[Test lib order-proofs client]]

Back to [[Lib index]].
