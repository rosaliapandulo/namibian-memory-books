---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/orders.functions.ts
updated: 2026-11-28
generated: true
---

# orders.functions.ts

- File: `src/lib/orders.functions.ts`
- Folder: [[Lib index]]
- Size: 278 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `placeOrder` | const |  |
| `submitPaymentProof` | const |  |
| `notifyOrderStatus` | const | Administrators only: emails the customer about a new order status (when email is set up). |

## Imports

### Components
- none

### Lib modules
- [[Lib catalog]]
- [[Lib book trims]]
- [[Lib server-log]]
- [[Lib payments methods]]
- [[Lib shop discount-note]]
- [[Lib shop finishing-note]]
- [[Lib notifications templates]]
- [[Lib order-proofs tracking-note]]
- [[Lib shop runtime server]]
- [[Lib shop order-pricing server]]
- [[Lib notifications mailer server]]
- [[Lib business]]

### Other files
- [[Src integrations supabase auth-middleware]]
- [[Src integrations supabase client server]]

Packages: `@tanstack/react-start`, `zod`

## Imported by

### Routes
- [[Route cart]]

### Other modules
- [[Component admin OrderDrawer]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
