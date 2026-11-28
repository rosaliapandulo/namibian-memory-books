# Orders and order emails

## Name and one-line job
Orders and order emails: lets a customer follow their orders in My orders, and emails them when an order is placed, paid proof arrives or the status changes.

## Status
building. My orders and the emails are built. Email sending is off until the owner adds email secrets. The upload of proof of payment has a server function but no screen yet.

## Owner decision
Not recorded as a dated decision. Manual EFT with admin verification is in `README.md`. Email wording is in `src/lib/notifications/templates.ts`; setup is in `docs/emails-and-print-files.md`.

## Who uses it and where
Signed-in customers on `/orders`. Admins change statuses in Admin (see admin-console), which can trigger emails.

## How it works
`/orders` lists the customer's orders with a status label and tone (Awaiting payment, Proof of payment received, Paid, Printing, On its way, Delivered, Cancelled), the items, and the discounts read back from the order notes. When an order is placed, the server sends a confirmation email. `submitPaymentProof` (server function) records a payment proof path and reference, sets the payment status to submitted and sends a "proof received" email. When an admin moves an order to Paid, Printing, On its way, Delivered or Cancelled, the Admin order drawer calls `notifyOrderStatus`, which checks the admin role on the server, picks the email for that status and sends it. A missing or failing email service never blocks the order: every call returns `{sent: false, reason}` and the order carries on.

## Key files
- `src/routes/orders.tsx`: My orders.
- `src/lib/order-status.ts`: the status and payment status words and tones.
- `src/lib/orders.functions.ts`: `placeOrder`, `submitPaymentProof`, `notifyOrderStatus`, and the email helper.
- `src/lib/notifications/templates.ts`: email subjects and bodies, and which status sends which email.
- `src/lib/notifications/mailer.server.ts`: sending through the provider (Resend), only when its secrets exist.
- `src/lib/account-data.ts`: `useMyOrders`, `useAllOrders`, `useUpdateOrder`.
- `src/lib/shop/discount-note.ts`: reads the discount line for display.
- `src/lib/server-log.ts`: server error logging used by the email helper.
- `docs/emails-and-print-files.md`: setup of the email secrets.

## Data and API
Supabase tables `orders` and `order_items`; private storage bucket `payment-proofs`. Server secrets: `EMAIL_PROVIDER`, `RESEND_API_KEY`, `EMAIL_FROM`, optional `EMAIL_REPLY_TO` and `SITE_URL` (see `docs/environments-and-go-live.md`). No new routes.

## Design rules that apply
`docs/design-language.md` section 5 (badges: status always has a word, never colour alone) and section 7.

## Tests
- `src/lib/notifications/notifications.test.ts`: email text, status mapping, missing setup.
- `src/lib/server-log.test.ts`: server logging.
- `src/components/admin/OrdersPanel.test.tsx`: status change and notify call from Admin.

## How to verify
1. Place a test order (see cart-and-codes), then open `/orders`. Must be visible: the order with "Awaiting payment" and its items.
2. In Admin, move the order to Paid. Must be visible: a message saying the email was sent, or "Email is not set up yet" when the secrets are missing.
3. After adding the secrets: a real email arrives at the customer address with the order number.
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
None.

## Known limits
- No screen calls `submitPaymentProof`, so a customer cannot upload proof from My orders, although the confirmation email text says they can (tech-debt item TD-007 in `docs/tech-debt-audit.md`; checked against the code on 2026-11-28).
- Nothing is sent until the email secrets are added; this has not been tested with a real provider from this repository.
- Totals in emails show only when `PRICES_CONFIRMED` is true.
- The admin can set any status in any order (no rule such as "paid before printing").

## Open questions
- Is a screen for uploading proof of payment wanted before launch?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
