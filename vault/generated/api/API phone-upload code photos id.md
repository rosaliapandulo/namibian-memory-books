---
type: api-route
area: api
status: generated
tags: [area/api, api-route]
path: src/routes/api/phone-upload.$code.photos.$id.ts
updated: 2026-11-30
generated: true
---

# API route /api/phone-upload/:code/photos/:id

- File: `src/routes/api/phone-upload.$code.photos.$id.ts`
- URL path: `/api/phone-upload/:code/photos/:id`
- Size: 16 lines
- Methods: `GET`
- Handlers: `handleGetPhoto`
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
