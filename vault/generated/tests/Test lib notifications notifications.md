---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/notifications/notifications.test.ts
updated: 2026-11-29
generated: true
---

# notifications.test.ts

- File: `src/lib/notifications/notifications.test.ts`
- Test cases: 23

## Subject

- [[Lib notifications templates]]
- [[Lib notifications mailer server]]
- [[Lib order-status]]

## What it checks

- order emails
- writes a subject, text and html for every kind, always naming the order
- escapes anything a customer typed before putting it in the html
- lists the books and the total on the confirmation only
- does not invent bank details: until they are set it says they will be sent
- uses the first name and falls back politely
- explains collection for collect orders and delivery otherwise
- adds the orders link and contact line only when given
- does not point customers to a proof upload screen that does not exist
- carries the tracking link in the order email and keeps a reply line
- leaves the total out when there is no real total to show
- only maps real order statuses, and never emails for 'awaiting payment'
- sending email
- does nothing, without error, until email is set up
- ...and 14 more

Back to [[Tests map]].
