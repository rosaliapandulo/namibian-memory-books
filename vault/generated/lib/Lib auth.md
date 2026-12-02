---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/auth.tsx
updated: 2026-11-30
generated: true
---

# auth.tsx

- File: `src/lib/auth.tsx`
- Folder: [[Lib index]]
- Size: 110 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `AuthProvider` | function | Single app-wide auth listener. |
| `useAuth` | function |  |
| `useHostIsLocal` | function | True when this page was opened on the computer that runs the site (preview mode only allows the admin there). |
| `useIsAdmin` | function |  |
| `useSignOut` | function |  |
| `safeRedirect` | function | Only allow same-origin relative paths as post-login destinations. |

## Imports

### Components
- none

### Lib modules
- [[Lib dev-auth]]
- [[Lib local-request]]

### Other files
- [[Src integrations supabase client]]

Packages: `react`, `@tanstack/react-query`, `@tanstack/react-router`, `@supabase/supabase-js`

## Imported by

### Routes
- [[Route root]]
- [[Route admin]]
- [[Route auth]]
- [[Route books]]
- [[Route cart]]
- [[Route create]]

### Other modules
- [[Component admin DiagnosePanel]]
- [[Component book OrderBookDialog]]
- [[Component site AccountGate]]
- [[Component site SiteHeader]]
- [[Lib account-data]]
- [[Lib cart]]

## Tests

- [[Test lib auth]]

Back to [[Lib index]].
