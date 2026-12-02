---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/suggestions/api.server.test.ts
updated: 2026-11-30
generated: true
---

# api.server.test.ts

- File: `src/lib/suggestions/api.server.test.ts`
- Test cases: 12

## Subject

- [[Lib suggestions api server]]

## What it checks

- POST /api/suggestions
- stores a valid suggestion with the browser family and answers without echoing the text
- rejects bad input with a plain message
- answers 200 and stores nothing when the honeypot is filled
- refuses a body over 4 KB and malformed JSON
- limits one caller to 5 an hour
- GET /api/suggestions
- is for the admin only
- lists newest first with the count of similar suggestions
- refuses an unknown filter
- PATCH /api/suggestions
- is for the admin only
- changes the status and note, and cleans the note
- refuses a wrong status, an empty change and an unknown id
- ...and 2 more

Back to [[Tests map]].
