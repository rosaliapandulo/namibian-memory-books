---
type: index
area: lib
status: generated
tags: [area/lib, index]
path: src/lib/
updated: 2026-11-29
generated: true
---

# Lib index

Every module in `src/lib/`. Grouped by folder; root files first.

## Folders

- [[Lib folder admin]]: Pure helpers for the admin panels.
- [[Lib folder book]]: Book studio model (StudioDesign), layouts, templates, renderer helpers, drafts, print spec.
- [[Lib folder import]]: 
- [[Lib folder narration]]: 
- [[Lib folder notifications]]: Order emails: wording and the mailer.
- [[Lib folder order-proofs]]: 
- [[Lib folder payments]]: Payment methods (manual EFT first).
- [[Lib folder phone-upload]]: Phone upload relay: browser relay, server API and stores.
- [[Lib folder photos]]: 
- [[Lib folder prefs]]: 
- [[Lib folder pricing]]: Pure pricing logic, price store and the browser adapter to the shop server.
- [[Lib folder print]]: 
- [[Lib folder shop]]: Shop server: prices, coupons, gift cards (file store in dev, D1 on Cloudflare).
- [[Lib folder suggestions]]: 
- [[Lib folder typography]]: 

## Root modules

| Module | Purpose | Used by |
| --- | --- | --- |
| [[Lib access]] | Who can open which page, in one plain table. | 1 |
| [[Lib account-data]] | Exports useMyProjects, useMyOrders, useAllOrders, OrderRow, ... | 7 |
| [[Lib auth]] | Exports AuthProvider, useAuth, useHostIsLocal, useIsAdmin, ... | 12 |
| [[Lib business]] | Customer-service details shown on Contact, FAQ and Delivery pages. | 10 |
| [[Lib cart]] | Exports useCart, useAddToCart | 4 |
| [[Lib catalog]] | Product catalogue and pricing. | 23 |
| [[Lib dev-auth]] | TEMPORARY DEV-ONLY SIGN-IN BYPASS. | 15 |
| [[Lib error-capture]] | Captures the original Error out-of-band so server.ts can recover the stack when h3 has already swallowed the throw into a generic 500 Response. | 1 |
| [[Lib error-page]] | Exports renderErrorPage | 2 |
| [[Lib launch-readiness]] | Exports LaunchItem, launchChecklist, launchRemaining | 4 |
| [[Lib local-request]] | "Is this request really from the computer that runs the site?" Used to lock the admin to the host computer while preview mode (sign-in off) is on. | 2 |
| [[Lib lovable-error-reporting]] | Exports reportLovableError | 1 |
| [[Lib occasions]] | Exports OccasionId, Occasion, OCCASIONS, getOccasion | 5 |
| [[Lib order-choice]] | One place that decides the size, cover, finish and copies for an order. | 3 |
| [[Lib order-status]] | Exports ORDER_STATUSES, OrderStatus, ORDER_STATUS_LABEL, Tone, ... | 6 |
| [[Lib orders functions]] | Exports placeOrder, submitPaymentProof, notifyOrderStatus | 2 |
| [[Lib photos]] | Exports PHOTO_BUCKET, PROOF_BUCKET, ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES, ... | 1 |
| [[Lib random-code]] | Readable random codes (no 0/O/1/I). | 3 |
| [[Lib saved-for-later]] | Exports SavedItem, readSaved, addSaved, removeSaved, ... | 2 |
| [[Lib server-log]] | Minimal production error log: one JSON line per error, with the route, message and time. | 4 |
| [[Lib shop]] | Storefront product list: the shop grid, product pages and home-page popular books. | 8 |
| [[Lib site-images]] | Site picture set: the hero and one picture per occasion, calendars and prints-and-boxes. | 3 |
| [[Lib size-outline]] | Exports SizeOutline, OUTLINE_SCALE_CM, sizeOutline | 1 |
| [[Lib utils]] | Exports cn | 68 |

Back to [[Generated index]] and [[01 Architecture]].
