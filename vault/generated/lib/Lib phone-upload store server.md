---
type: server-module
area: server
status: generated
tags: [area/server, server-module, folder/phone-upload]
path: src/lib/phone-upload/store.server.ts
updated: 2026-11-30
generated: true
---

# store.server.ts

- File: `src/lib/phone-upload/store.server.ts`
- Folder: [[Lib folder phone-upload]]
- Size: 231 lines
- Runs on the server only (`.server.ts`), see [[Server modules]]

**Purpose.** Storage behind the phone-upload routes.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PHOTO_MAX_BYTES` | const |  |
| `PHOTO_RETENTION_MS` | const |  |
| `PHOTOS_PER_CODE` | const |  |
| `ALLOWED_MIME` | const |  |
| `PhotoMime` | type |  |
| `StoreFailure` | type |  |
| `PhotoInfo` | interface |  |
| `AddResult` | type |  |
| `ListResult` | type |  |
| `PhoneUploadStore` | interface |  |
| `cleanName` | function | The uploaded file name is only a label: strip anything that is not plain text and cap its length. |
| `DEFAULT_DATA_DIR` | const |  |
| `createFileStore` | function |  |
| `D1Like` | interface | The slice of the Cloudflare D1 binding used here (kept local so no extra types package is needed). |
| `D1Statement` | interface |  |
| `R2Like` | interface | The slice of an R2 bucket binding used here. |
| `createD1Store` | function |  |
| `RuntimeEnv` | interface |  |
| `createRuntimeStore` | function | Binding present means D1 (and R2 when a PHONE_UPLOADS bucket is bound); otherwise the dev file store. |

## Imports

### Components
- none

### Lib modules
- none

Packages: `node:fs`, `node:path`

## Imported by

### Routes
- none

### Other modules
- [[Lib order-proofs store server]]
- [[Lib phone-upload api server]]
- [[Lib phone-upload runtime server]]

## Tests

- [[Test lib phone-upload store server]]

Back to [[Lib index]].
