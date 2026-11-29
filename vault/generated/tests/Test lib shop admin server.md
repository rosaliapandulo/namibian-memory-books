---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/shop/admin.server.test.ts
updated: 2026-11-29
generated: true
---

# admin.server.test.ts

- File: `src/lib/shop/admin.server.test.ts`
- Test cases: 4

## Subject

- [[Lib shop admin server]]

## What it checks

- previewAdminFor
- preview off: nobody is admin here
- preview on and a genuinely local request: admin
- preview on through a tunnel or a public host: refused, even with Host set to localhost
- exports the preview admin id

Back to [[Tests map]].
