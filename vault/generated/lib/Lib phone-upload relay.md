---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/phone-upload]
path: src/lib/phone-upload/relay.ts
updated: 2026-11-30
generated: true
---

# relay.ts

- File: `src/lib/phone-upload/relay.ts`
- Folder: [[Lib folder phone-upload]]
- Size: 231 lines

**Purpose.** The go-between for phone-to-desktop photo upload.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `ReceivedPhoto` | interface |  |
| `UploadRelay` | interface |  |
| `RelayFailure` | type |  |
| `RelayError` | class |  |
| `RelayOptions` | interface |  |
| `createMemoryRelay` | function |  |
| `BROADCAST_CHANNEL_NAME` | const |  |
| `createBroadcastRelay` | function | Same-browser relay: the tab that made the session answers photos sent from another tab. |
| `HttpRelayOptions` | interface |  |
| `createHttpRelay` | function | Relay that talks to the site's own routes (src/routes/api/phone-upload.*). |
| `createDefaultRelay` | function | Pages served over http(s) talk to the server; anything else keeps to the same-browser relay. |
| `getRelay` | function | The one place that chooses the relay. |

## Imports

### Components
- none

### Lib modules
- [[Lib phone-upload session]]

## Imported by

### Routes
- [[Route phone-upload]]

### Other modules
- [[Component book PhoneUploadDialog]]

## Tests

- [[Test lib phone-upload relay]]

Back to [[Lib index]].
