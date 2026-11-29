---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/sample-images.ts
updated: 2026-11-29
generated: true
---

# sample-images.ts

- File: `src/lib/book/sample-images.ts`
- Folder: [[Lib folder book]]
- Size: 53 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `isSampleImageId` | const | Sample pictures are ids s1, s2, ... |
| `replaceStudioPhoto` | function | Swaps one sample picture for one of the customer's photos everywhere it appears. |
| `replaceSamplesInOrder` | function | Customer photos take the sample pictures' places one by one, in the order the sample pictures appear. |
| `stripSampleImages` | function | The design with every sample picture taken out, for saving to the cloud, ordering and print. |
| `SampleImageCatalogue` | type | Sample pictures a design needs to be drawn: found through its template, or empty when it has none. |
| `resolveSampleImages` | function |  |

## Imports

### Components
- none

### Lib modules
- [[Lib book studio]]
- [[Lib book types]]

## Imported by

### Routes
- none

### Other modules
- [[Component book PrintSheets]]
- [[Lib book auto-arrange]]
- [[Lib book design-templates]]
- [[Lib book studio]]
- [[Lib book template-data]]
- [[Lib print issues]]

## Tests

- [[Test lib book sample-book-gaps]]
- [[Test lib book sample-templates]]
- [[Test lib print contract-invariants]]

Back to [[Lib index]].
