---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/server-log.test.ts
updated: 2026-11-28
generated: true
---

# server-log.test.ts

- File: `src/lib/server-log.test.ts`
- Test cases: 4

## Subject

- [[Lib server-log]]

## What it checks

- server error log
- formats route, message and time as one JSON line
- copes with non-error values and a missing route
- does not leak query strings or secrets from the route
- writes to the console and never throws

Back to [[Tests map]].
