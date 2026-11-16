# Order emails and print files

## Order emails
The shop emails the customer when an order is placed, when a payment proof is received, and when an
administrator moves the order to Paid, Printing, On its way, Delivered or Cancelled (the Admin page shows
what happened each time). Wording lives in `src/lib/notifications/templates.ts`.

Nothing is sent until an email account is added in the project's Secrets:

| Secret | Value |
| --- | --- |
| `EMAIL_PROVIDER` | `resend` |
| `RESEND_API_KEY` | the key from the provider |
| `EMAIL_FROM` | for example `Namibian Memory Books <orders@your-domain>` (an address on a domain verified with the provider) |
| `EMAIL_REPLY_TO` | optional: where replies should go |
| `SITE_URL` | optional: the public address of the shop, so emails link to My orders |

Until then every call returns "Email is not set up yet" and orders carry on normally. Bank details appear in the
confirmation email only after they are filled in `EFT_DETAILS` (`src/lib/payments/methods.ts`).

## Print files
`/print` shows a book at its printed size, one sheet per page: front cover, every interior page, back cover.
Choose Print, then Save as PDF (margins None, scale 100%, Background graphics on). Administrators reach it from
the Print file link on each order item; in a browser it shows the book being edited there.

The sizes and bleed are an assumed specification (200 or 300 mm square, 3 mm bleed, covers as separate sheets
with the artwork scaled to fill the bleed). They live in `src/lib/book/print-spec.ts` and should be corrected
when the print partner confirms its specification (trim sizes, bleed, spine, colour profile, file format).
Empty photo spaces print as plain paper.
