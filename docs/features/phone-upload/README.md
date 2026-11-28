# Phone upload

## Name and one-line job
Phone upload: lets a customer in the editor show a QR code, scan it with a phone and send photos straight into the book.

## Status
shipped on the dev server. The Cloudflare tables and storage are not applied, so on Cloudflare it has not run.

## Owner decision
Not recorded as a dated decision. Built on the shop's own server instead of Supabase (`docs/phone-upload-relay.md`: the earlier request to Lovable is withdrawn).

## Who uses it and where
A customer in the editor (Photos panel) and the same customer's phone at `/phone-upload?s=CODE`. No sign-in.

## How it works
The editor opens a session with an 8 character code that lives 15 minutes and shows a QR code of the link. The phone page resizes each photo so its longest side is at most 2400 pixels and sends it. The editor polls the relay: every 2 seconds at first, every 5 seconds after the first minute, stops when the dialog closes and carries on quietly if the connection drops. Photos appear in the book as they arrive. In a plain browser without a server (tests, two tabs), a two-tab relay through BroadcastChannel is the fallback.

## Key files
- `src/components/book/PhoneUploadDialog.tsx`: the desktop dialog with the QR code.
- `src/routes/phone-upload.tsx`: the phone page.
- `src/lib/phone-upload/session.ts`: code, 15 minute lifetime, link, resize plan.
- `src/lib/phone-upload/resize.ts`: resizing in the browser.
- `src/lib/phone-upload/relay.ts`: HTTP relay and the two-tab fallback.
- `src/lib/phone-upload/api.server.ts`: request handling and limits.
- `src/lib/phone-upload/store.server.ts`: in-memory plus file store (dev) and the D1 and optional R2 store.
- `src/lib/phone-upload/runtime.server.ts`: picks the store.
- `src/routes/api/phone-upload.sessions.ts`: open a session.
- `src/routes/api/phone-upload.$code.photos.ts`: send and list photos.
- `src/routes/api/phone-upload.$code.photos.$id.ts`: fetch one picture.
- `cloudflare/phone-upload.sql`: tables `phone_upload_sessions` and `phone_upload_photos` (not applied).
- `src/lib/random-code.ts`: the code generator.
- `docs/phone-upload-relay.md`: design, limits and deploy steps.

## Data and API
Routes: `POST /api/phone-upload/sessions`, `POST /api/phone-upload/:code/photos` (raw image body or multipart), `GET /api/phone-upload/:code/photos?since=ID`, `GET /api/phone-upload/:code/photos/:id`. Rules: JPEG, PNG or WebP decided from the first bytes, at most 8 MB, at most 40 photos per code, unknown code 404, expired 410. Photos are deleted after 24 hours. Dev storage: sessions in memory, bytes in the git-ignored `.data/phone-uploads/`. Cloudflare: the `nmb_shop` D1 binding, bytes in R2 if a bucket is bound as `PHONE_UPLOADS`, otherwise a BLOB column.

## Design rules that apply
`docs/design-language.md` section 7 (touch targets, 16 px text, no hover-only content).

## Tests
- `src/lib/phone-upload/api.server.test.ts`
- `src/lib/phone-upload/store.server.test.ts`
- `src/lib/phone-upload/relay.test.ts`
- `src/lib/phone-upload/session.test.ts`
- `src/lib/phone-upload/resize.test.ts`
- `src/components/book/PhoneUploadDialog.test.tsx`
- `src/routes/phone-upload.test.tsx`

## How to verify
1. On the dev server open the editor, Photos, "From your phone". Must be visible: the "Add photos from your phone" dialog with a QR code and a short code.
2. Open the link on a phone on the same network (or the ngrok link). Must be visible: the phone page; choose photos and send.
3. Back on the desktop within a few seconds. Must be visible: the photos listed or added to the book.
4. Wait over 15 minutes and try again with the old code. Must be visible: an "expired" message.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
Phone photos are reduced to 2400 pixels on the long side, which is sharp at 20 cm but not for a 30 cm full page at 300 dpi. The relay polls, so each open dialog makes a request every 2 to 5 seconds.

## Known limits
- The 8 character code is the only secret. Anyone who sees the QR or link can send and read photos until it expires; there is no per visitor rate limit on guessing or creating sessions, only the 40 photo cap per code.
- Photos can be read by anyone with the code for up to 24 hours, even after the session closes. Content is not scanned.
- The Cloudflare path (D1 tables, R2, cron cleanup) has not been run; `cloudflare/phone-upload.sql` is not applied.
- Restarting the dev server forgets sessions.

## Open questions
- Add a Cloudflare rate limiting rule on `/api/phone-upload/*` before heavy public use?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
