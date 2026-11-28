---
type: api-route
area: api
status: generated
tags: [area/api, api-route]
path: src/routes/api/phone-upload.$code.photos.ts
updated: 2026-11-28
generated: true
---

# API route /api/phone-upload/:code/photos

- File: `src/routes/api/phone-upload.$code.photos.ts`
- URL path: `/api/phone-upload/:code/photos`
- Size: 25 lines
- Methods: `POST`, `GET`
- Handlers: `handleUploadPhoto`, `handleListPhotos`
- Store and runtime: [[Lib phone-upload runtime server]]

**Purpose.** Thin route file: it hands the request to the handler module named below.

## Feature folder

- `docs/features/phone-upload/`: [[Doc features phone-upload README]]

## Imports

### Components
- none

### Lib modules
- [[Lib phone-upload api server]]
- [[Lib phone-upload runtime server]]

Packages: `@tanstack/react-router`

## Tests

- none mapped (no test file named after it or importing it)

Back to [[API routes]] and [[02 Routes map]].
