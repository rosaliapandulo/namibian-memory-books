---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/phone-upload]
path: src/lib/phone-upload/api.server.ts
updated: 2026-11-28
generated: true
---

# api.server.ts

- File: `src/lib/phone-upload/api.server.ts`
- Folder: [[Lib folder phone-upload]]
- Size: 119 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Request handling for the phone-upload routes, kept free of any router so it can be tested with plain Requests.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `ApiDeps` | interface |  |
| `CODE_PATTERN` | const | Same alphabet as src/lib/random-code.ts: no 0, O, 1 or I. |
| `sniffImage` | function | What the bytes really are. |
| `handleCreateSession` | function |  |
| `handleUploadPhoto` | function |  |
| `handleListPhotos` | function |  |
| `handleGetPhoto` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib phone-upload session]]
- [[Lib phone-upload store server]]

## Imported by

### Routes
- [[API phone-upload code photos id]]
- [[API phone-upload code photos]]
- [[API phone-upload sessions]]

### Other modules
- none

## Tests

- [[Test lib phone-upload api server]]

Back to [[Lib index]].
