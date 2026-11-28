---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/phone-upload]
path: src/lib/phone-upload/session.ts
updated: 2026-11-28
generated: true
---

# session.ts

- File: `src/lib/phone-upload/session.ts`
- Folder: [[Lib folder phone-upload]]
- Size: 29 lines

**Purpose.** Phone-to-desktop upload: pure helpers.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `SESSION_TTL_MS` | const |  |
| `PHONE_MAX_EDGE_PX` | const | Longest side sent from a phone. |
| `newSessionCode` | const |  |
| `isSessionExpired` | function |  |
| `phoneUploadUrl` | function |  |
| `planResize` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib random-code]]

## Imported by

### Routes
- none

### Other modules
- [[Component book PhoneUploadDialog]]
- [[Lib phone-upload api server]]
- [[Lib phone-upload relay]]
- [[Lib phone-upload resize]]

## Tests

- [[Test lib phone-upload session]]

Back to [[Lib index]].
