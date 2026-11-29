---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/pricing]
path: src/lib/pricing/price-store.ts
updated: 2026-11-29
generated: true
---

# price-store.ts

- File: `src/lib/pricing/price-store.ts`
- Folder: [[Lib folder pricing]]
- Size: 157 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SETTINGS_VERSION` | const |  |
| `WriteOptions` | interface |  |
| `LoadStatus` | type |  |
| `SettingsAdapter` | interface |  |
| `migratePriceSettings` | function |  |
| `memoryAdapter` | function |  |
| `indexedDbAdapter` | function |  |
| `createPriceStore` | function |  |
| `priceStore` | const | In a real browser the shared server sits in front of the IndexedDB copy; without IndexedDB (tests, server rendering) it stays in memory. |
| `usePriceSettings` | function | Live price settings; empty (no prices shown) on the server and until the browser copy has loaded. |
| `usePriceLoad` | function | Whether the saved prices have been read yet, and a way to try again after a failed read. |
| `usePricesShared` | function | True when the prices on this page came from, or were last saved to, the shared server. |
| `usePricesShown` | function | True once the admin has entered at least one size price; until then no price is shown anywhere. |

## Imports

### Components
- none

### Lib modules
- [[Lib pricing server-price-adapter]]
- [[Lib pricing pricing-model]]

Packages: `react`

## Imported by

### Routes
- [[Route cart]]
- [[Route delivery]]
- [[Route faq]]
- [[Route orders]]
- [[Route pricing]]
- [[Route product slug]]

### Other modules
- [[Component admin CouponsPanel]]
- [[Component admin DiagnosePanel]]
- [[Component admin OverviewPanel]]
- [[Component admin PriceSettingsPanel]]
- [[Component admin admin-ui]]
- [[Component book OrderBookDialog]]
- [[Component site SavedForLater]]
- [[Component site ShopBits]]
- [[Lib pricing server-price-adapter]]
- [[Lib shop api server]]
- [[Lib shop order-pricing server]]

## Tests

- [[Test components admin PriceSettingsPanel loading]]
- [[Test lib pricing price-store]]
- [[Test lib pricing pricing-trims]]

Back to [[Lib index]].
