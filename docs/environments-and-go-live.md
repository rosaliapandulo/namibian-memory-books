# Environments and going live

## Where the shop runs

| Environment | Where | Sign-in | Prices | Used for |
| --- | --- | --- | --- | --- |
| Development (`dev` branch) | The client PC, port 8080, shown to the client through the ngrok link | Off (preview mode: `VITE_DISABLE_AUTH=true` in the git-ignored `.env.local`) | Labelled test prices | Building and showing work |
| Pre-launch copy (`pre-dev`) | On hold. Needs its own database before it is created | On | Labelled test prices | Trying real accounts, orders and emails without touching live data |
| Live | Not decided. The project is connected to Lovable, so Lovable publish is the default | On | Real | Real customers |

Rules that apply everywhere: never rewrite pushed history (Lovable syncs from it), take a backup branch before each push to `dev`, and never edit `supabase/`, `drizzle/`, `.github/`, `package.json`, `bun.lock`, `.env` or `AGENTS.md` by hand.

## Settings that live in code

All of these are on the Admin page under "Before launch", read from the same switches the shop uses:

| Setting | File | Done when |
| --- | --- | --- |
| Preview mode (sign-in bypass) | `VITE_DISABLE_AUTH` in `.env.local`, `src/lib/dev-auth.ts` | The variable is gone and the file is deleted |
| Prices | `src/lib/catalog.ts` (`PRICES_CONFIRMED`, `SHOW_TEST_PRICES`) | Real prices entered, `PRICES_CONFIRMED = true`, `SHOW_TEST_PRICES = false` |
| Bank details | `EFT_DETAILS` in `src/lib/payments/methods.ts` | `configured: true` with the real account |
| Contact details, last-order dates | `src/lib/business.ts` | `CONTACT.configured: true`, dates added |
| Terms, Privacy, Returns | `LEGAL_REVIEWED` in `src/lib/business.ts` | The business has read them |
| Print specification | `PRINT_SPEC_CONFIRMED` in `src/lib/book/print-spec.ts` | The print partner has confirmed sizes, bleed and spine |

## Settings that live on the server (project Secrets)

These cannot be read by the browser, so the Admin checklist cannot show them.

| Secret | Value |
| --- | --- |
| `EMAIL_PROVIDER` | `resend` |
| `RESEND_API_KEY` | key from the email provider (never pasted into chat or code) |
| `EMAIL_FROM` | an address on a domain verified with the provider |
| `EMAIL_REPLY_TO` | optional |
| `SITE_URL` | optional: the public address, so emails link to My orders |

## Go-live order

1. Back up `dev` (a `backup/…` branch).
2. Fill in prices, bank details, contact details and last-order dates; set the flags above.
3. Have the business read the Terms, Privacy and Returns pages; set `LEGAL_REVIEWED`.
4. Confirm the print specification with the print partner; update `src/lib/book/print-spec.ts`; set `PRINT_SPEC_CONFIRMED`.
5. Add the email secrets and place one test order to see the emails arrive.
6. Create a test account, then run the signed-in checks: save a book to the account, reopen it, duplicate, rename, delete, order, upload a payment proof, and open the print file from Admin.
7. Turn sign-in on (remove `VITE_DISABLE_AUTH`, delete `src/lib/dev-auth.ts` and its uses), publish, and check the live address on a phone.

## Feature folders

Every feature has a folder under `docs/features/` that says what it is, where it lives, how to verify it and what is planned. Read the folder before you change a feature, and update it in the same change. A new or planned feature gets its folder first, with status `planned`. The rules, the lifecycle checklist and the naming rules are in [docs/features/README.md](features/README.md); the list of all features is in [docs/features/index.md](features/index.md). A test (`src/lib/features-docs.test.ts`) fails when a folder, a heading, an index row or a named file is missing.
