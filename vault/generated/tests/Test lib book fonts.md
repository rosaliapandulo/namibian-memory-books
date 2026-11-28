---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/book/fonts.test.ts
updated: 2026-11-28
generated: true
---

# fonts.test.ts

- File: `src/lib/book/fonts.test.ts`
- Test cases: 14

## Subject

- [[Lib book fonts]]

## What it checks

- font library registry
- holds 12 to 16 families with unique ids and css names
- keeps the four original families
- uses only known kinds and publication kinds
- has every registered file on disk, as a real woff2
- has a licence file per family that holds the OFL text
- reports sizes close to the files on disk
- lists every file with its sha256 in the README
- covers Afrikaans and German letters in every family and records latin-ext notes
- has a font-face rule in styles.css for every file, with swap
- preloads only the eager files and has no Google font links
- builds css stacks with a generic fallback
- fontsForPublication
- returns registered ids for every publication kind
- ...and 2 more

Back to [[Tests map]].
