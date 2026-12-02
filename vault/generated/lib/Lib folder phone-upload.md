---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/phone-upload/
updated: 2026-11-30
generated: true
---

# Lib folder: phone-upload

Phone upload relay: browser relay, server API and stores.

- Folder: `src/lib/phone-upload/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib phone-upload api server]] | Request handling for the phone-upload routes, kept free of any router so it can be tested with plain Requests. | 3 | 1 |
| [[Lib phone-upload relay]] | The go-between for phone-to-desktop photo upload. | 2 | 1 |
| [[Lib phone-upload resize]] | Exports UPLOAD_JPEG_QUALITY, resizeForUpload | 1 | 1 |
| [[Lib phone-upload runtime server]] | Chooses and caches the store for this server process. | 4 | 0 |
| [[Lib phone-upload session]] | Phone-to-desktop upload: pure helpers. | 4 | 1 |
| [[Lib phone-upload store server]] | Storage behind the phone-upload routes. | 3 | 1 |

## Tests in this folder

- [[Test lib phone-upload api server]]
- [[Test lib phone-upload relay]]
- [[Test lib phone-upload resize]]
- [[Test lib phone-upload session]]
- [[Test lib phone-upload store server]]

Back to [[Lib index]].
