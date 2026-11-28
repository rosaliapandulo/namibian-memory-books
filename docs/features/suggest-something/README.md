# Suggest something

## Name and one-line job
Suggest something: a customer says what is missing (clip art, a template, a layout, a font, a size, anything) and the owner reads it in the admin console.

## Status
building

The dialog, the server, the admin section and the placements are built and tested. The round trip (send, list, change status, remove) was checked against the running dev server with curl. The browser walk-through (screenshots, phone width) was NOT done: the shared browser stopped responding under load. The D1 table is written and tested against node:sqlite but NOT applied to the live database.

## Owner decision
28 Nov 2026: the owner asked for a suggest feature placed where customers get stuck, kept as simple as possible (smallest version that works, a Not Doing list, no new concepts). Written down in this folder only.

## Who uses it and where
- Visitors and customers open the dialog from a link or button. Placements:
  - editor Clip art panel: a prominent "Cannot find it? Tell us what you need" when a search finds nothing (the typed words are prefilled), and a quiet link under the list (`src/components/book/ClipartPicker.tsx`)
  - editor Layouts panel: quiet link at the end (`src/components/book/LayoutLibrary.tsx`)
  - product page, next to "More sizes coming": "Need another size?" (`src/routes/product.$slug.tsx`)
  - site footer, Help column: "Suggest something" (`src/components/site/SiteFooter.tsx`)
  - Contact page and FAQ: one link each (`src/routes/contact.tsx`, `src/routes/faq.tsx`)
- The admin reads and triages them in the Suggestions section of `/admin`, and sees a "New suggestions" number on the Overview.

## How it works
A visitor taps a link. A small dialog asks one question, "What were you looking for?", with six kind chips and an optional email. The page path, the editor panel, the search words, the selected product or size, the date and the browser name (only the name) are added without asking. The browser sends it to `POST /api/suggestions`. The server cleans it, checks it and stores it with status new. If the visitor is offline or the server fails, up to 5 suggestions wait in this browser and are sent the next time the site loads online. The admin sees them newest first, with a count of identical texts, and can set a status (new, seen, planned, done) and a short note.

## Key files
- `src/components/site/SuggestDialog.tsx`: the dialog (form, thank-you state, plain errors, honeypot).
- `src/components/site/SuggestButton.tsx`: the trigger (link, button or bare look) and the outbox flush on load.
- `src/lib/suggestions/suggest-model.ts`: kinds, statuses, validation, cleaning, normaliser, similar count, rate limiter.
- `src/lib/suggestions/outbox.ts`: the local outbox (5 at most).
- `src/lib/suggestions/client.ts`: browser submit and flush.
- `src/lib/suggestions/store.server.ts`: store interface, file store, D1 store.
- `src/lib/suggestions/api.server.ts`: request handling.
- `src/lib/suggestions/runtime.server.ts`: picks the store.
- `src/lib/suggestions/admin-client.ts`: admin fetch helpers and the Overview number.
- `src/routes/api/suggestions.ts`: the route.
- `src/components/admin/SuggestionsPanel.tsx`: the admin section.
- `cloudflare/suggestions.sql`: the D1 table (not applied).

## Data and API
- Dev server: `.data/suggestions.json` (git-ignored). Cloudflare: table `suggestions` in `cloudflare/suggestions.sql`, on the existing `nmb_shop` binding. Not applied yet, see `docs/cloudflare-d1.md`.
- `POST /api/suggestions`: public. Text 3 to 500 characters, email up to 200 with a simple pattern, body up to 4 KB, control characters removed, 5 an hour and 20 a day per caller in memory. A filled honeypot gets a 200 and nothing is stored. The answer never repeats the input.
- `GET /api/suggestions?status=&kind=`: admin only, newest first, each row with `similar`.
- `PATCH /api/suggestions`: admin only, `{id, status?, note?}`.
- The admin check is `supabaseAdminCheck` from `src/lib/shop/admin.server.ts`, used as it is.
- The email is shown only in the admin.

## Design rules that apply
`docs/design-language.md`: ivory paper, ink text, one terracotta button, 4px corners, 44px targets, plain copy.

## Tests
- `src/lib/suggestions/suggest-model.test.ts`: validation, cleaning, normaliser, similar count, limiter.
- `src/lib/suggestions/client.test.ts`: outbox and submit and flush.
- `src/lib/suggestions/store.server.test.ts`: one contract run against the file store, the memory store and the D1 store on node:sqlite with the real SQL.
- `src/lib/suggestions/api.server.test.ts`: POST, GET, PATCH, rate limit, honeypot, size limit.
- `src/components/site/SuggestDialog.test.tsx`: dialog and button.
- `src/components/admin/SuggestionsPanel.test.tsx`: admin section.

## How to verify
1. Open the home page, scroll to the footer, tap "Suggest something". The dialog opens with the cursor in the question.
2. Open a product page (a product with "More sizes coming"), tap "Need another size?". The Size chip is chosen.
3. In the editor, open Clip art, type nonsense in the search. "Cannot find it? Tell us what you need" appears and the dialog opens with the words prefilled.
4. Send one. "Thank you" appears.
5. Open `/admin` on the computer that runs the site. Overview shows New suggestions 1. Suggestions lists it. Change its status and add a note.
6. Press Escape in the dialog: it closes. Tab stays inside it.
7. Turn the network off, send one: the dialog says it is saved on this device.
8. Delete the test rows from `.data/suggestions.json`.

## Print and performance notes
None. The dialog is small and only mounts when opened.

## Known limits
- The rate limit is kept in memory, so on Cloudflare it is per worker instance, not global.
- Not applied to the live D1 database yet.
- No delete in the admin. Rows stay until removed by hand.
- Browser name comes from the user agent text and is a best guess.
- Themes: the link sits at the end of the themes page and of the in-editor theme list. No separate empty-filter message was added because no filter there can show nothing.
- Rows are re-read from the file on every call, so deleting rows from `.data/suggestions.json` by hand takes effect at once.

## Not doing
- No accounts, no sign-in.
- No voting and no public board.
- No email sending.
- No AI triage.
- No screenshots.

## Open questions
- When the site moves to Cloudflare, apply `cloudflare/suggestions.sql`.

## Changelog
- 2026-11-28: built the dialog, server, admin section and placements.
