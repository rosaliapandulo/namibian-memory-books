---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/local-request.ts
updated: 2026-11-29
generated: true
---

# local-request.ts

- File: `src/lib/local-request.ts`
- Folder: [[Lib index]]
- Size: 73 lines

**Purpose.** "Is this request really from the computer that runs the site?" Used to lock the admin to the host computer while preview mode (sign-in off) is on.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `isLocalHostname` | function | True for exactly localhost, 127.0.0.1 and ::1 (with or without brackets). |
| `isLocalRequest` | function |  |
| `browserHostIsLocal` | function | True when this page (in the browser) was opened on localhost, 127.0.0.1 or [::1]. |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Lib auth]]
- [[Lib shop admin server]]

## Tests

- [[Test lib local-request]]

Back to [[Lib index]].
