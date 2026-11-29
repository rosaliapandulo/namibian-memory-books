---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/photos.ts
updated: 2026-11-29
generated: true
---

# photos.ts

- File: `src/lib/photos.ts`
- Folder: [[Lib index]]
- Size: 131 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PHOTO_BUCKET` | const |  |
| `PROOF_BUCKET` | const |  |
| `ACCEPTED_IMAGE_TYPES` | const |  |
| `MAX_UPLOAD_BYTES` | const |  |
| `LOW_RES_PX` | const | Shorter side below this prints soft on a 20 cm page (≈150 dpi). |
| `lowResThresholdPx` | function | Minimum shorter side for ≈150 dpi, by page width in cm (a full-page photo). |
| `ProjectImage` | interface |  |
| `uploadPhoto` | function | Uploads the original (for printing) and a light preview (for the editor). |
| `deletePhoto` | function |  |
| `useSignedUrls` | function | Batched, cached signed URLs for private files. |
| `isLowRes` | function |  |

## Imports

### Components
- none

### Lib modules
- none

### Other files
- [[Src integrations supabase client]]

Packages: `@tanstack/react-query`

## Imported by

### Routes
- none

### Other modules
- [[Lib book cloud-save]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
