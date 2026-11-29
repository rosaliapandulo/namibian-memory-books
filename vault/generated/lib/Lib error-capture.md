---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/root]
path: src/lib/error-capture.ts
updated: 2026-11-29
generated: true
---

# error-capture.ts

- File: `src/lib/error-capture.ts`
- Folder: [[Lib index]]
- Size: 82 lines

**Purpose.** Captures the original Error out-of-band so server.ts can recover the stack when h3 has already swallowed the throw into a generic 500 Response.

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `describeError` | function |  |
| `consumeLastCapturedError` | function |  |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Src server]]

## Tests

- none mapped (no test file named after it or importing it)

Back to [[Lib index]].
