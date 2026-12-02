---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/phone-upload/relay.test.ts
updated: 2026-11-30
generated: true
---

# relay.test.ts

- File: `src/lib/phone-upload/relay.test.ts`
- Test cases: 14

## Subject

- [[Lib phone-upload relay]]

## What it checks

- delivers a photo sent by the phone to the desktop
- keeps sessions apart
- stops delivering after unsubscribe
- refuses a photo for a code nobody created
- refuses a photo once the session has expired
- getRelay
- returns one shared relay
- createDefaultRelay
- uses the server relay on http and https pages
- falls back to the same-browser relay otherwise
- HttpRelay polling
- polls every 2 seconds, then every 5 seconds after a minute
- stops polling when the subscription is closed
- keeps trying while offline and delivers once the network returns
- ...and 4 more

Back to [[Tests map]].
