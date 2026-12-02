---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/local-request.test.ts
updated: 2026-11-30
generated: true
---

# local-request.test.ts

- File: `src/lib/local-request.test.ts`
- Test cases: 5

## Subject

- [[Lib local-request]]

## What it checks

- isLocalHostname
- isLocalRequest
- accepts plain local requests on every local host form
- refuses a public host
- refuses a local-looking Host header when the URL says otherwise, and the other way round
- refuses when the socket address is not loopback, accepts loopback forms
- fails closed on junk input

Back to [[Tests map]].
