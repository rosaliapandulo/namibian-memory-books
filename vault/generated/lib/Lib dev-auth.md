---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/dev-auth.ts
updated: 2026-11-29
generated: true
---

# dev-auth.ts

- File: `src/lib/dev-auth.ts`
- Folder: [[Lib index]]
- Size: 121 lines

**Purpose.** TEMPORARY DEV-ONLY SIGN-IN BYPASS.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `AUTH_BYPASS` | const |  |
| `PREVIEW_USER` | const |  |
| `PreviewCartItem` | type |  |
| `readPreviewCart` | function |  |
| `addPreviewCartItem` | function |  |
| `restorePreviewCartItem` | function | Puts a row that was set aside ("save for later") back in the preview cart. |
| `setPreviewQuantity` | function |  |
| `removePreviewItem` | function |  |
| `readPreviewOrders` | function |  |
| `placePreviewOrder` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib shop discount-note]]
- [[Lib shop finishing-note]]
- [[Lib order-proofs tracking-note]]

Packages: `@supabase/supabase-js`

## Imported by

### Routes
- [[Route admin]]
- [[Route cart]]
- [[Route create]]
- [[Route print]]
- [[Route track]]

### Other modules
- [[Component admin AdminShell]]
- [[Component admin DiagnosePanel]]
- [[Component book OrderBookDialog]]
- [[Component site ShopBits]]
- [[Lib account-data]]
- [[Lib auth]]
- [[Lib cart]]
- [[Lib launch-readiness]]
- [[Lib order-proofs client]]
- [[Lib saved-for-later]]

## Tests

- [[Test lib book visual-build]]

Back to [[Lib index]].
