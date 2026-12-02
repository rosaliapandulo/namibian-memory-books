---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/order-proofs/api.server.test.ts
updated: 2026-11-30
generated: true
---

# api.server.test.ts

- File: `src/lib/order-proofs/api.server.test.ts`
- Test cases: 18

## Subject

- [[Lib order-proofs api server]]

## What it checks

- sniffProof
- knows JPEG, PNG, WebP and PDF from the first bytes only
- upload
- accepts a JPEG, PNG, WebP and PDF and stores them under a server-made key
- takes the type from the bytes, not the header
- never trusts the file name
- reads a multipart form with a file field
- refuses an empty body
- stops a body over 8 MB while it streams, even with no length header
- accepts a file of exactly 8 MB
- says 404 for an unknown order, a wrong token and a missing or malformed token, the same for each
- allows 10 uploads per hour per order token, then 429, and another order is not affected
- slows down someone who keeps guessing tokens
- calls the follow-up after a stored proof and survives it failing
- ...and 8 more

Back to [[Tests map]].
