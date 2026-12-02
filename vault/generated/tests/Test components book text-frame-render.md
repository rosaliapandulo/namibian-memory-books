---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/book/text-frame-render.test.tsx
updated: 2026-11-30
generated: true
---

# text-frame-render.test.tsx

- File: `src/components/book/text-frame-render.test.tsx`
- Test cases: 8

## Subject

- [[Component book StudioBook]]
- [[Component book PrintSheets]]
- [[Component book useBookFlow]]
- [[Lib book spread]]
- [[Lib book studio]]
- [[Lib book types]]

## What it checks

- text frame renderer
- draws each frame with the lines the flow engine made, and the story carries on in the linked frame
- is identical in the editor, the thumbnail renderer and the print sheets
- scales the type with the frame, so a frame drawn at another size keeps its shape
- shows the overflow badge in the editor only, when nothing is linked
- shows no badge when the story fits
- draws a frame across the fold identically on both pages, shifted one page
- falls back to a plain text box when no flow is given (galleries, old callers)
- draws a masthead frame on a cover

Back to [[Tests map]].
