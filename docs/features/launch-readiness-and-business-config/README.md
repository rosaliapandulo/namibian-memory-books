# Launch readiness and business config

## Name and one-line job
Launch readiness and business config: the switches and settings that say whether the shop may take real orders (prices, bank details, contact details, last-order dates, legal review, print spec, sign-in), and the Admin checklist that reads them.

## Status
shipped as a checklist. The shop is not ready to launch: five of the seven items are still open (see Known limits).

## Owner decision
Not recorded as a dated decision. The go-live order is in `docs/environments-and-go-live.md`. Real prices, bank details and print specification are blocked on the owner and the print partner (`roadmap.md`, "Phase 6").

## Who uses it and where
The owner reads it in Admin, "Launch checklist" (and Overview). Developers change the switches in code.

## How it works
`launchChecklist()` builds seven items, each reading the same constant the shop uses, so the list cannot disagree with the site: sign-in on (no preview mode), real prices confirmed and test label removed, bank details entered, contact details entered, last-order dates set, Terms/Privacy/Returns reviewed, print specification confirmed. Each item says where to fix it, and the Admin panel gives the owner a plain next action. While prices are unconfirmed the placeholder prices can be shown as clearly labelled test prices; with no admin prices at all, no price is shown. Server-side settings (the email secrets and the public site address) cannot be read by the browser and are listed in `docs/environments-and-go-live.md`.

## Key files
- `src/lib/launch-readiness.ts`: the seven items and the count of what remains.
- `src/components/admin/LaunchPanel.tsx`: the Admin view with next actions.
- `src/components/site/LaunchChecklist.tsx`: a standalone checklist component (not used by any page when checked on 2026-11-28).
- `src/lib/catalog.ts`: `PRICES_CONFIRMED`, `SHOW_TEST_PRICES`, `TEST_PRICE_NOTE`.
- `src/lib/business.ts`: `CONTACT`, `ORDER_DEADLINES`, `LEGAL_REVIEWED`.
- `src/lib/payments/methods.ts`: `EFT_DETAILS` (bank details).
- `src/lib/book/print-spec.ts`: `PRINT_SPEC_CONFIRMED`.
- `src/lib/dev-auth.ts`: the preview mode switch (`AUTH_BYPASS`).
- `docs/environments-and-go-live.md`: environments, settings, secrets and the go-live order.
- `docs/emails-and-print-files.md`: email secrets.

## Data and API
Constants in code and server secrets (`EMAIL_PROVIDER`, `RESEND_API_KEY`, `EMAIL_FROM`, optional `EMAIL_REPLY_TO` and `SITE_URL`). Nothing is stored.

## Design rules that apply
`docs/design-language.md` section 5 (badges: status with a word) and section 7.

## Tests
- `src/lib/launch-readiness.test.ts`: items listed once with where to fix them, honest current state, remaining count.
- `src/lib/branding-pricing.test.ts`: pricing visibility and test labels.

## How to verify
1. Open Admin, Launch checklist. Must be visible: seven items, each done or open, with the next action for the open ones.
2. Change nothing in code, open `/pricing` with no admin prices. Must be visible: no prices.
3. When a switch is flipped in code (for example `LEGAL_REVIEWED`), reload Admin. Must be visible: that item turns done.
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
None.

## Known limits
- Open today: sign-in is off in the dev environment (preview mode), prices are not confirmed, bank details are empty, last-order dates are empty, the legal pages are unreviewed and the print specification is unconfirmed. Contact details are entered.
- The checklist is advisory. The server still accepts orders while the items are open (the order function only checks that the payment method is available).
- The pre-launch copy (`pre-dev`) is on hold until it has its own database.
- Where the live site will run (Lovable publish or Cloudflare) is not decided.

## Open questions
- Real prices, bank details and last-order dates from the owner.
- The print partner's specification.
- Live hosting decision.

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
