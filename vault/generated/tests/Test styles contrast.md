---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/styles.contrast.test.ts
updated: 2026-11-30
generated: true
---

# styles.contrast.test.ts

- File: `src/styles.contrast.test.ts`
- Test cases: 8

## Subject

- [[Lib book look-kit]]
- [[Lib book design-templates]]

## What it checks

- token set
- keeps the teal ring and exposes teal
- editor rail grows with the text size
- sizes the rail column in rem so a long label such as Backgrounds is not clipped at 130 percent text
- source: the full-screen studio sizes its rail column in rem as well, so the label grows with the text
- warning text on the dark page
- the warning colour itself reads on the dark page and on a tinted pill, because dark mode uses it for warning text
- source: every plain warning text class has a dark variant
- look kit pages and covers (the paper texture sits under every word)
- found all four textures
- page text keeps 4.5:1 on every kit paper, even with the texture at its darkest (light and dark theme: pages use the...
- source: the kit never recolours text, so a dark site theme cannot reach the page text

Back to [[Tests map]].
