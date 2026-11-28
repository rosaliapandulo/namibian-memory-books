---
type: hub
area: lib
status: hand-written
tags: [area/lib, hub, shop]
path: src/lib/shop/
updated: 2026-11-28
---

# 04 Shop, prices and orders

Back to [[00 Home]]. Folder notes: [[Lib folder shop]], [[Lib folder pricing]], [[Lib folder notifications]], [[Lib folder payments]], [[Lib folder phone-upload]].

## Catalog and prices

- [[Lib catalog]] holds sizes, covers, delivery options, regions and the switches `PRICES_CONFIRMED` and `SHOW_TEST_PRICES`. While prices are not confirmed, the site shows labelled test prices (or none). Before launch: real prices, `PRICES_CONFIRMED = true`, `SHOW_TEST_PRICES = false`.
- [[Lib pricing pricing-model]] is pure logic: sizes, covers, delivery, bulk tiers, coupons and gift card amounts. With no admin price entered, every function answers "no price".
- [[Lib pricing price-store]] keeps the admin's price copy in the browser; [[Lib pricing server-price-adapter]] reads and writes the shared prices through the shop server. [[Lib pricing price-display]] formats them.
- Prices are whole cents (N$ 450 is 45000). The admin sets prices, including the paid "we finish it for you" service ([[08 Decisions log]]).

## Shop server

Fixes the old problem that prices, coupons and gift cards lived only in the admin's browser. Story and limits: [[Doc shop-server]]. Pieces:

| Piece | Note |
| --- | --- |
| Storage interface, file store (dev), D1 store | [[Lib shop store server]] |
| Request handlers | [[Lib shop api server]] |
| Admin check | [[Lib shop admin server]] |
| Store choice from the `nmb_shop` binding | [[Lib shop runtime server]] |
| Order pricing and redemption | [[Lib shop order-pricing server]], used by [[Lib orders functions]] |
| Browser checks | [[Lib shop check-client]], [[Lib shop use-cart-codes]] |
| Routes | [[API routes]] |
| Tables | [[Data model]]: [[Table settings]], [[Table coupons]], [[Table gift_cards]], [[Table gift_card_ledger]], [[Table coupon_redemptions]] |

Rules in short: prices are public to read and admin only to change; coupon and gift card checks are limited to 20 calls a minute per IP; a gift card balance changes only together with a ledger row, in one transaction, and never goes below zero; a coupon cannot pass `max_uses`; one order counts once per coupon. A role sent by the browser is never trusted. In preview mode the preview user counts as admin, but only for requests that really come from this PC.

## Orders and emails

- [[Lib orders functions]]: `placeOrder` prices the cart from the server document, checks the coupon and gift card again, stores totals and a discount line in the order notes, then redeems both. If a redemption fails the order is undone. [[Lib shop discount-note]] reads that line back.
- Orders live in Supabase (`orders`, `order_items`). The schema is Lovable's, so discounts have no columns of their own.
- [[Lib order-status]] names the statuses; [[Lib notifications templates]] holds the email wording and [[Lib notifications mailer server]] sends it. Nothing is sent until the email secrets are set. See [[Doc emails-and-print-files]].
- Payment: manual EFT with admin verification ([[Lib payments methods]]); bank details appear only when `EFT_DETAILS.configured` is true. A gateway can be added later.
- Cart: [[Lib cart]], [[Lib saved-for-later]]. Order choice (size, cover, finish, copies) is in [[Lib order-choice]] and [[Component book OrderBookDialog]].

## Phone upload

A phone sends photos to the desktop editor through a code (QR link), with no sign-in. Server side: [[Lib phone-upload api server]], [[Lib phone-upload store server]], [[Lib phone-upload runtime server]]. Browser side: [[Lib phone-upload relay]] (HTTP relay, with a two-tab fallback) and [[Lib phone-upload resize]]. Rules: JPEG, PNG or WebP by the first bytes, at most 8 MB, at most 40 photos per code, a session lasts 15 minutes, photos are deleted after 24 hours. Tables are in `cloudflare/phone-upload.sql` and are not applied yet. Doc: [[Doc phone-upload-relay]].

## Going live

Settings in code and secrets on the server, in order: [[Doc environments-and-go-live]]. The Admin page shows a launch checklist ([[Lib launch-readiness]]).

## Admin

[[Components admin]] and [[Route admin]]. The admin is locked to this PC while preview mode is on. Feature docs: [[Features]].

## Newer server areas

- Payment proof and order tracking: [[Lib folder order-proofs]] ([[Lib order-proofs api server]], [[Lib order-proofs store server]], [[Lib order-proofs timeline]]). Feature doc: [[Doc features payment-proof-and-tracking README]].
- "Suggest something" box for customers and the owner's inbox: [[Lib folder suggestions]]. Feature doc: [[Doc features suggest-something README]].
- Personal preferences on this workstation: [[Lib folder prefs]]. Feature doc: [[Doc features workstation-personalisation README]].
- The paid finishing service: [[Doc features finishing-service README]].
