---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/admin]
path: src/lib/admin/orders-view.ts
updated: 2026-11-30
generated: true
---

# orders-view.ts

- File: `src/lib/admin/orders-view.ts`
- Folder: [[Lib folder admin]]
- Size: 44 lines

**Purpose.** Searching, filtering, sorting and counting orders for the admin screens.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `OrderLike` | interface |  |
| `StatusFilter` | type |  |
| `SortDir` | type |  |
| `matchesSearch` | function |  |
| `viewOrders` | function |  |
| `statusCounts` | function | Counts per status for the filter chips. |
| `OrderSummary` | interface |  |
| `summariseOrders` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib order-status]]

## Imported by

### Routes
- [[Route admin]]

### Other modules
- [[Component admin OrdersPanel]]
- [[Component admin OverviewPanel]]

## Tests

- [[Test lib admin orders-view]]

Back to [[Lib index]].
