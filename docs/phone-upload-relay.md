# Phone upload relay

Status: built on our own server. The request that used to be here (tables and a bucket to be created by Lovable) is withdrawn and struck out at the bottom of this page; nothing from Lovable or Supabase is needed.

## What was built

| Part | File |
| --- | --- |
| Storage interface and both stores | `src/lib/phone-upload/store.server.ts` |
| Request handling (checks, limits, answers) | `src/lib/phone-upload/api.server.ts` |
| Store choice at runtime | `src/lib/phone-upload/runtime.server.ts` (the Cloudflare entry `src/server.ts` hands it the bindings) |
| Routes | `src/routes/api/phone-upload.sessions.ts`, `phone-upload.$code.photos.ts`, `phone-upload.$code.photos.$id.ts` |
| Browser side | `createHttpRelay` in `src/lib/phone-upload/relay.ts`; `getRelay()` uses it on http(s) pages and keeps the two-tab relay as the fallback |
| Database tables | `cloudflare/phone-upload.sql` (NOT APPLIED, see `docs/cloudflare-d1.md`) |

Routes:

- `POST /api/phone-upload/sessions` with `{"code": "ABCD2345"}` opens a session for 15 minutes.
- `POST /api/phone-upload/:code/photos` sends one photo, either as the raw image body (optional `x-file-name` header) or as multipart with a `file` field.
- `GET /api/phone-upload/:code/photos?since=<id>` lists photos newer than `id`.
- `GET /api/phone-upload/:code/photos/:id` returns the picture.

Rules the server enforces: JPEG, PNG or WebP only (decided from the file's first bytes, not from what the sender says), at most 8 MB, at most 40 photos per code, unknown code is 404, expired is 410, the file name is only a cleaned label and never a path. Photos are deleted after 24 hours; sessions last 15 minutes.

The desktop polls every 2 seconds while the dialog is open, every 5 seconds after the first minute, stops when it closes, and carries on quietly if the connection drops.

## Where photos live

- Dev server (this PC): sessions in memory, picture bytes in `.data/phone-uploads/<code>/` (git-ignored). A restart forgets sessions; stray folders are swept after 24 hours.
- Cloudflare: when the `nmb_shop` D1 binding exists the D1 store is used automatically. Bytes go to R2 if a bucket is bound as `PHONE_UPLOADS`, otherwise into a BLOB column (8 MB limit per row).

## What is needed at deploy time on Cloudflare

1. Bind the D1 database `nmb-shop` as `nmb_shop` in the Worker.
2. Run `cloudflare/phone-upload.sql` once: `npx wrangler d1 execute nmb-shop --remote --file cloudflare/phone-upload.sql`.
3. Optional, recommended once photos are common: create an R2 bucket and bind it as `PHONE_UPLOADS`. No code change.
4. Add a Cron Trigger that calls the cleanup, or accept the built-in sweep that runs at most once a minute when requests arrive.
5. Confirm the Worker receives its bindings through `src/server.ts` (the entry passes `env` to `setRuntimeEnv`); this has not been run on Cloudflare yet.

## Security: capability by secret

Nobody signs in. Whoever knows the 8-character code can send photos to it and read what was sent. The code is the only secret: 32 symbols over 8 places is about 1.1 million million combinations, and each code lives 15 minutes, so guessing is impractical but not impossible for a determined attacker with unlimited requests. Limits: the code is in the QR link and in the browser address bar, so anyone who sees the QR or the link can use it until it expires; there is no per-visitor rate limit on guessing or on creating sessions, only the 40-photo cap per code; a photo can be read by anyone with the code for up to 24 hours even after the session closes; the content is not scanned. Add a per-IP rate limit (Cloudflare rate limiting rule on `/api/phone-upload/*`) before heavy public use.

## Struck out: the old request to Lovable

~~Please add tables `phone_upload_sessions` and `phone_upload_photos`, a private storage bucket `phone-uploads`, row-level security and Realtime in Supabase.~~ Not needed: replaced by the Cloudflare D1 and R2 design above.
