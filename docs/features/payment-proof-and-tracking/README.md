# Payment proof and order tracking

## Name and one-line job
Payment proof and order tracking: a customer who paid by bank transfer (EFT) opens a private link, sees where the order is and sends a photo or PDF of the proof; the admin sees the proof and checks it.

## Status
building. Works on the dev server (files in the git-ignored `.data/proofs`) and was checked in the browser with a preview order. On Cloudflare it has not run: the R2 bucket and the `order_proofs` table do not exist yet.

## Owner decision
Roadmap item N4 and tech-debt TD-007 (`docs/tech-debt-audit.md`): customers pay by EFT and there was no screen to send proof. Built on the shop's own server, the same way as phone upload, because there are no Lovable credits.

## Who uses it and where
- A customer, with no sign-in, at `/track?order=<number>&t=<token>`. The link is on the order confirmation, in My orders (`/orders`) and in the order email.
- The admin in the order drawer at `/admin` (Orders), section "Proof of payment".

## How it works
When an order is placed, a 12 character random token is written into the order notes as `[Tracking: XXXXXXXXXXXX]` (the same trick as the discount line), so no database change is needed. The tracking page checks the order number and token on the server and shows the order number, the steps (Awaiting payment, Proof received, Paid, In print, On its way, Delivered, or Cancelled), the amount still to pay and an upload box. Bank details show only when `EFT_DETAILS` is configured; otherwise the page says they arrive by email. The customer uploads a JPG, PNG, WebP or PDF up to 8 MB. The server checks the real first bytes, stores the file under a name it makes itself, and moves an order that was awaiting payment to "Proof of payment received". The admin opens the order, sees a thumbnail or PDF link, and marks each proof checked or not accepted (with a note the customer sees), then uses "Move to next status" as before.

## Key files
- `src/routes/track.tsx`: the public tracking page.
- `src/components/site/ProofDropzone.tsx`: the upload box (camera or file, progress, retry, offline message).
- `src/components/admin/ProofsList.tsx`: proofs in the admin order drawer.
- `src/lib/order-proofs/tracking-note.ts`: make, read and hide the token line; the link.
- `src/lib/order-proofs/timeline.ts`: the plain-words steps.
- `src/lib/order-proofs/types.ts`: shared types and the 8 MB limit.
- `src/lib/order-proofs/store.server.ts`: file store (dev) and D1 plus R2 store.
- `src/lib/order-proofs/api.server.ts`: upload, list, file and status handlers with the limits.
- `src/lib/order-proofs/order-lookup.server.ts`: finds an order from number and token.
- `src/lib/order-proofs/runtime.server.ts`: picks the store.
- `src/lib/order-proofs/track.functions.ts`: the public question "what is this order's state".
- `src/lib/order-proofs/client.ts`: browser calls and plain-words errors.
- `src/lib/order-proofs/preview-orders.ts`: preview-mode orders kept in the browser.
- `src/routes/api/order-proofs.ts`: upload and list route.
- `src/routes/api/order-proofs.$id.ts`: admin status change route.
- `src/routes/api/order-proofs.$id.file.ts`: file route.
- `cloudflare/order-proofs.sql`: table `order_proofs` (not applied).
- `src/lib/orders.functions.ts`: writes the token when an order is placed and puts the link in the email.
- `src/lib/notifications/templates.ts`: the order email carries the tracking link.

## Data and API
- `POST /api/order-proofs?order=&t=`: raw file or multipart "file". 8 MB, JPG, PNG, WebP or PDF decided from the first bytes, 10 uploads per hour per order token, at most 20 files per order. Unknown order or token is 404.
- `GET /api/order-proofs?order=&t=`: the list (an administrator may leave out the token).
- `GET /api/order-proofs/:id/file?order=&t=`: the file (token or administrator).
- `PATCH /api/order-proofs/:id`: `{status: received | checked | rejected, note}`, administrator only, using `src/lib/shop/admin.server.ts`.
- Table `order_proofs(id, order_ref, created_at, file_name, mime, size, storage_key, status, note)`. Dev: `.data/proofs/index.json` and the files beside it.

## Design rules that apply
`docs/design-language.md`: Dune Paper, one terracotta button, 4px corners, 44px touch targets, plain wording.

## Tests
- `src/lib/order-proofs/tracking-note.test.ts`
- `src/lib/order-proofs/timeline.test.ts`
- `src/lib/order-proofs/store.server.test.ts`
- `src/lib/order-proofs/api.server.test.ts`
- `src/lib/order-proofs/client.test.ts`
- `src/lib/order-proofs/preview-orders.test.ts`
- `src/components/site/ProofDropzone.test.tsx`
- `src/lib/notifications/notifications.test.ts`

## How to verify
1. Place a preview order from the cart. Must be visible: "Track this order and send proof of payment".
2. Open it. Must be visible: the order number, the steps with "Awaiting payment" marked, the amount still to pay, the upload box.
3. Choose a small image. Must be visible: "Thank you. We have your proof of payment" and the file under "Sent so far".
4. Open `/admin`, Orders, the order. Must be visible: the proof with a thumbnail, "Mark checked" and "Not accepted".
5. Mark it checked and "Move to Paid", then reload the tracking page. Must be visible: "Paid" marked.
6. Browser audit recipes: `tools/ui-audit/RECIPES.md` when that file exists.

## Print and performance notes
None. The tracking page loads no photos until a proof exists.

## Known limits
- Real orders: the Cloudflare path (R2 bucket `ORDER_PROOFS`, the `order_proofs` table) has not run. Without the bucket uploads answer "not switched on".
- Preview orders live only in the browser that placed them, so their tracking link works only there. On the server, preview mode accepts any well-formed `PREVIEW-` number with a well-formed token; real order numbers are always checked against the orders table.
- The token sits in the order notes; anyone with the link can see the order status and upload files. Files are not scanned.
- The rate limit is kept in memory per server process, so it resets on restart and is per worker on Cloudflare.
- For real orders the order moves to "Proof of payment received" when a file arrives, but no email goes out for that step until the admin changes the status.
- The admin Overview "Proof received" count counts orders in that status, not files.

## Open questions
- Which bank details should show on the tracking page (`EFT_DETAILS` is empty)?

## Changelog
- 2026-11-28: built on the dev server; documented the Cloudflare steps still to do.
