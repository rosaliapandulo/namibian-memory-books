---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/order-proofs]
path: src/lib/order-proofs/preview-orders.ts
updated: 2026-11-30
generated: true
---

# preview-orders.ts

- File: `src/lib/order-proofs/preview-orders.ts`
- Folder: [[Lib folder order-proofs]]
- Size: 49 lines

**Purpose.** Preview-mode orders (sign-in off) live in this browser's storage, not in the database, so the tracking page and the admin read and change them here.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PreviewOrderLike` | interface |  |
| `readOrders` | function |  |
| `findPreviewOrder` | function | The preview order with this number whose notes carry this token, or null. |
| `markPreviewProofReceived` | function | A proof arrived: the order waits for the admin as "Proof of payment received" (mirrors markProofReceived on the server). |
| `updatePreviewOrder` | function | The administrator changes a preview order (Move to next status, payment). |
| `removePreviewOrders` | function | Removes every preview order whose number starts with the prefix (test clean-up). |

## Imports

### Components
- none

### Lib modules
- [[Lib order-proofs tracking-note]]

## Imported by

### Routes
- [[Route track]]

### Other modules
- [[Lib account-data]]

## Tests

- [[Test lib order-proofs preview-orders]]

Back to [[Lib index]].
