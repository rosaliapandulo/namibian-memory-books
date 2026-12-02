---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/order-proofs]
path: src/lib/order-proofs/tracking-note.ts
updated: 2026-11-30
generated: true
---

# tracking-note.ts

- File: `src/lib/order-proofs/tracking-note.ts`
- Folder: [[Lib folder order-proofs]]
- Size: 59 lines

**Purpose.** The interim way an order's tracking token is kept: a line in the order notes, written when the order is placed: [Tracking: ABCDEFGH2345] The token is the only secret behind the public tracking...

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `TRACKING_TOKEN_LENGTH` | const |  |
| `TRACKING_TOKEN_PATTERN` | const | Same alphabet as randomCode: no 0, O, 1 or I. |
| `ORDER_REF_PATTERN` | const | Order numbers such as NMB-1042 or PREVIEW-123456. |
| `newTrackingToken` | function |  |
| `isTrackingToken` | const |  |
| `isOrderRef` | const |  |
| `buildTrackingNote` | function | The line the server writes into the order notes. |
| `parseTrackingToken` | function | The token stored in the notes, or null when there is none. |
| `stripTrackingNote` | function | The customer's own words (and any discount line), without the tracking line. |
| `trackingPath` | function | Site-relative link to the tracking page. |
| `trackingUrl` | function | Absolute link for emails, or undefined when the site address or token is not known. |
| `sameToken` | function | Compares two tokens without stopping at the first different character. |

## Imports

### Components
- none

### Lib modules
- [[Lib random-code]]

## Imported by

### Routes
- [[Route cart]]
- [[Route orders]]
- [[Route track]]

### Other modules
- [[Component admin OrderDrawer]]
- [[Component site OrderPlaced]]
- [[Lib dev-auth]]
- [[Lib order-proofs api server]]
- [[Lib order-proofs order-lookup server]]
- [[Lib order-proofs preview-orders]]
- [[Lib orders functions]]

## Tests

- [[Test lib order-proofs tracking-note]]

Back to [[Lib index]].
