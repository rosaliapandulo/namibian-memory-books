---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/studio-shell.ts
updated: 2026-11-29
generated: true
---

# studio-shell.ts

- File: `src/lib/book/studio-shell.ts`
- Folder: [[Lib folder book]]
- Size: 34 lines

**Purpose.** Rules for the full-screen editor shell.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `StudioShell` | type |  |
| `shellFromSearch` | function | The new full-screen shell is the default; ?shell=classic keeps the old page-in-the-site layout. |
| `hideSiteChrome` | function | While the full-screen editor is open the site header, promo bar, skip link and footer (every sibling of &lt;main>) are hidden AND inert, so Tab and screen readers never reach them, and the page... |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- [[Route create]]

### Other modules
- [[Component book StudioShell]]

## Tests

- [[Test lib book studio-shell]]

Back to [[Lib index]].
