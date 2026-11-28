# Photo import research: QR phone upload and other sources

Researched 28 Nov 2026. Items marked (verify) came from search summaries or forum posts and should be re-checked on the vendor page before building.

## Summary

| Option | Works for personal accounts? | Approval / cost | Effort | Verdict |
|---|---|---|---|---|
| A. QR phone-to-desktop upload | Yes, any phone | None, no third-party account | 3-4 days | Build first |
| Google Photos Picker API | Yes (user picks items) | Google Cloud project, OAuth consent screen, Photos API enabled; free; verification status of the picker scope to confirm (verify) | 4-6 days | Build second |
| Dropbox Chooser | Yes | Free app key, no production approval | 0.5-1 day | Cheap add-on |
| Google Drive Picker | Yes | drive.file scope, "non-sensitive", basic verification only | 1.5-2 days | Optional |
| OneDrive file picker v8 | Yes, with caveats | Free Entra app registration; personal-account quirks | 2-3 days | Optional, later |
| iCloud Photos | No developer API | n/a | n/a | Use native phone picker / QR instead |
| Instagram / Facebook | No for personal accounts | Meta app review, business accounts only | n/a | Do not build; tell users to save to phone, then QR |
| Flickr | Yes, OAuth 1.0 | Free non-commercial key; commercial key by approval | 2-3 days | Skip, tiny audience |

## 1. Google Photos

Facts (sources: [Google announcement](https://developers.googleblog.com/en/google-photos-picker-api-launch-and-library-api-updates/), [Photos API updates](https://developers.google.com/photos/support/updates), [Picker get started](https://developers.google.com/photos/picker/guides/get-started-picker), [Picker sessions](https://developers.google.com/photos/picker/guides/sessions)):
- Library API changed on 31 Mar 2025. The scopes photoslibrary.readonly, photoslibrary.sharing and photoslibrary were removed. Calls relying only on them return 403. The Library API can now only read and manage content the app itself created. It can no longer browse a user's library. So the Library API is useless for import.
- The Picker API is the replacement. The app creates a session and gets a `pickerUri`. The user opens it, selects photos in Google's own UI, and taps Done. The app polls the session until `mediaItemsSet` is true (using the recommended `pollingConfig` interval), calls `mediaItems.list` with the sessionId, downloads each item from its `baseUrl` with an OAuth bearer token, then deletes the session.
- Google's docs suggest showing the `pickerUri` as a QR code and a link. The picker cannot be opened in an iframe. `/autoclose` can be appended for web apps. After Done, the URI stops working, so each pick needs a new session.
- On a phone the user is redirected to the Google Photos app or web UI, picks, and returns. On desktop, the QR code lets them pick on the phone, which fits our use case well.
- The app only ever sees items the user picked. This is a privacy advantage.
- Google rate-limits session creation, but the exact numbers were not found. Normal use should not hit them.
- Cost: no API fee found. Needs a Google Cloud project, the Photos Picker API enabled, an OAuth consent screen with privacy policy and a verified domain. Unverified apps are limited to 100 test users and show a warning screen. Whether the picker scope is classed sensitive and needs a full review was not confirmed in the docs found. Check "Configure your app" on the Picker guide before starting (verify).
- Small non-profit-scale shops can use it. Nothing in the docs restricts by company size. The new Photos API User Data and Developer Policy applies.
- Download notes: the `baseUrl` links are short-lived and need the token header. Fetch them right away, with size parameters (e.g. `=w2048-h2048`) where supported for lighter transfer, or the original for print quality (verify parameters). Do the download from the browser, since the token lives there. This costs the customer's data, so offer the original only on request.
- Requires the Google account owner to have Google Photos. Android users mostly do; iPhone users often do not.

## 2. Other sources

- **Dropbox Chooser** ([Chooser docs](https://www.dropbox.com/developers/chooser), [developer guide](https://www.dropbox.com/developers/reference/developer-guide)): drop-in JS (`dropins.js`) with a Chooser button. Needs a free Dropbox API app (not a Business-type app, per an old forum thread, verify). Register the site domains in the App Console. The Chooser needs no production approval. The app key is public. Returns temporary direct links (`linkType: "direct"`, valid about 4 hours). Multi-select and extension filter (`.jpg`, etc.) are supported. About 0.5-1 day.
- **Google Drive Picker** ([scope guide](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)): Google Picker widget plus Google Identity Services for a token. Use only the `drive.file` scope, which Google lists as non-sensitive with basic verification only. Needs an API key and OAuth client in Google Cloud. Multi-select supported. Fetch the file bytes with the token from the browser. About 1.5-2 days. Many customers keep photos in Google Drive less often than Google Photos, so it is lower value.
- **OneDrive file picker v8** ([docs](https://learn.microsoft.com/onedrive/developer/controls/file-pickers)): needs an Entra app registration (single-page app redirect) and a `sdk: "8.0"` launch. Personal (consumer) accounts need extra configuration, and forum reports show personal and multi-tenant setups are fiddly, including a Nov 2025 report of icon and search bugs (verify). Free. About 2-3 days with testing. Low priority.
- **iCloud**: no public web API for third parties. Apple's only route is the user-driven Data & Privacy transfer to Google Photos ([Apple](https://support.apple.com/is-is/118257)), not usable inside our app. The practical answer for iPhone users is the QR upload from the iPhone photo picker. Photos arrive as JPEG when "Most Compatible" is chosen. The browser file input on iOS can also convert HEIC to JPEG automatically in many cases (verify on a real device).
- **Instagram / Facebook**: the Instagram Basic Display API ended on 4 Dec 2024 ([Meta changelog](https://developers.facebook.com/docs/instagram-platform/changelog)). The replacement Instagram API supports only business and creator accounts, not personal ones. Facebook photo access through the Graph API needs app review for `user_photos` and a business verification step, which a small shop is unlikely to pass for this purpose (verify current Facebook state). Recommendation: do not build. Tell users to save to the phone camera roll, then use QR upload.
- **Flickr** ([API terms](https://www.flickr.com/services/api/tos/), [keys](https://www.flickr.com/services/api/misc.api_keys.html)): free non-commercial key; a shop that sells prints would likely need a commercial key via application and possibly fees (verify). OAuth 1.0a with signatures. Small user base. Skip.
- **Generic fallback that covers all of the above**: the native file input with `multiple` already lets Android and iOS users pick from Google Photos, iCloud Photos, Google Drive, Dropbox and OneDrive through the system picker. This is the most reliable cross-platform "import" and costs nothing. Make sure the upload button is prominent on mobile.

## 3. Phone-to-desktop QR upload

### User flow
1. On the desktop editor, the user clicks "Add photos from your phone". The page creates a session and shows a QR code plus a short link and a 6-character code (fallback when the camera will not scan).
2. The phone opens `https://<site>/m/<token>`, a tiny mobile page with a big "Choose photos" button. No sign-in. The page resizes images client-side and uploads them. A progress bar and "sent" ticks show on both screens.
3. The desktop editor shows the photos as they arrive, and they go into the same photo tray as normal uploads.

### Session and security
- Token: 128-bit random from a server, stored with the `project_id`/`user_id`, short expiry (15 min, extendable while active), single-purpose (upload only, cannot read or delete).
- The mobile page needs no account, so the token must be the only credential. Limit: max 100 files, max 10 MB each after resizing, rate limit per token and per IP, image content-type check, and revoke when the desktop closes the dialog or after expiry.
- The desktop is the owner. Files land in a staging area under the owner's user and project path, and the desktop confirms them into `project_images`. Reject any upload when the session is expired.
- Do not put the user's auth token in the QR code.
- Show a "Paired with phone" confirmation on desktop and an option to end the session.

### Architecture options
| | Server relay (storage + notify) | WebRTC peer-to-peer |
|---|---|---|
| How | Phone uploads to storage; desktop learns of new files by realtime event or polling | Direct browser to browser, signalling via the server |
| Slow Namibian links | Resumable, can retry, phone can close the browser after upload | Both must stay open; fails on strict mobile NAT without a TURN relay (paid or self-run) |
| Cost | Storage and egress we already pay | Free STUN; TURN needed for reliable use |
| Complexity | Low | High (signalling, ICE, reconnection) |
| Verdict | Recommended | Not worth it |

Server relay is also the better fit because the photos must end up in storage anyway.

### Recommended implementation on the current stack (Supabase via Lovable)
- Table `phone_upload_sessions(token, user_id, project_id, expires_at, status, file_count)` and a Storage prefix `photos/<user_id>/<project_id>/phone/`. The mobile page cannot use the customer's JWT, so it must call a server function (a TanStack Start server route) with the token. That function validates the token and issues a signed upload URL (`createSignedUploadUrl`) for each file, then records the file.
- Desktop delivery: Supabase Realtime subscription on the rows for that session, with a 3 s poll fallback (realtime sockets can drop on weak links). Polling a small count endpoint is cheap.
- Database changes must be made through Lovable, not by hand-editing migrations (per AGENTS.md). Ask Lovable to create the table and RLS policies. Server route code can be written in the repo.
- Use `uploadPhoto` logic reuse: refactor the preview step in `src/lib/photos.ts` (`makePreview`) so the phone page and the editor share it.

### Without Supabase (Cloudflare Workers)
The build target is Nitro with Cloudflare as the default (see `vite.config.ts`), so the server routes already run on Workers.
- **KV**: store `token -> {userId, projectId, expires}` with TTL. Cheap and simple; eventually consistent (up to about 60 s across regions), which is fine for a code that is created and used minutes later but is a risk for revocation.
- **D1**: SQL table for sessions and file records; consistent enough, free tier ample.
- **Durable Object per session** ([pricing](https://developers.cloudflare.com/durable-objects/platform/pricing)): holds the session state and a WebSocket to the desktop. The phone sends "file ready" to the object, which pushes to the desktop. Use the WebSocket Hibernation API so idle sessions are not billed for duration. The Free plan allows SQLite-backed objects with about 100,000 requests per day (verify current numbers). This gives true realtime without Supabase Realtime, at the cost of adding a Worker binding that Lovable's build may not expose (verify; Lovable-managed deployment may not allow custom wrangler bindings).
- **R2** for the bytes if storage must move off Supabase. Not needed now.
- Practical choice: keep Supabase for storage and session rows, use polling plus Realtime. Move to Durable Objects only if Lovable hosting allows custom bindings and polling proves too slow.

### Slow connections
- Resize on the phone before upload: longest side 3000 px, JPEG quality 0.85, which cuts a 5-12 MB photo to roughly 0.6-1.5 MB while staying above the print threshold for a 20 cm page (about 1200 px short side minimum per `LOW_RES_PX`). Offer a "send originals" toggle for print-critical photos.
- Use `createImageBitmap(file, { imageOrientation: "from-image" })` (already used) and `canvas.toBlob`. Process one photo at a time to avoid memory crashes on low-end Android. Use `OffscreenCanvas` in a worker where available.
- HEIC: Safari on iOS usually converts to JPEG when picking; Android gives JPEG. Where `createImageBitmap` fails, show the existing "Most Compatible" message.
- Upload files sequentially or with concurrency 2, each retried with backoff, with a per-file progress bar. Supabase signed upload URLs support simple retry; use the TUS resumable endpoint for files over about 6 MB if originals are sent.
- Keep the mobile page tiny (no editor bundle, no heavy fonts): under 100 KB so it loads on a poor link. Make it a separate lightweight route.
- Keep the screen awake on the phone during upload (`navigator.wakeLock` where supported) and warn "keep this page open until all photos show a tick".

### Work with existing drafts
`src/lib/book/local-draft.ts` stores photo blobs in IndexedDB so local editing needs no sign-in. Phone upload needs a server session, so a signed-out user would first need an anonymous or lightweight session. Options: (1) require sign-in for phone upload only; (2) use anonymous Supabase auth to create a guest project; (3) hold files in a temporary guest area keyed by the token and have the desktop download them into IndexedDB. Option 3 keeps the "never require sign-in for local editing" rule: desktop downloads the files from the staging area into the local draft, then the server deletes them. Recommended, with a 24 h cleanup.

## 4. Ranked recommendation

1. **QR phone upload (3-4 days)**. Highest value for Namibian mobile-first users, no third-party approvals, and it also covers iCloud, Instagram, Facebook and anything saved in the phone gallery.
   - Days: session table via Lovable (0.5), token server routes and signed upload (1), mobile page with client resize and progress (1), desktop dialog, realtime/poll delivery and tray integration (1), expiry, cleanup, rate limits, testing on real slow devices (0.5-1).
   - Risks: anonymous or guest handling; abuse of public upload links (mitigated by expiry, limits, size checks); Lovable limits on custom server bindings; iOS Safari memory limits with many photos.
   - Owner approvals: none. Needs Lovable to apply the database change.
2. **Dropbox Chooser (0.5-1 day)**. Cheap, no approval. Owner needs a free Dropbox account to create the app key and register domains.
3. **Google Photos Picker (4-6 days)**. Biggest platform for Android users. Owner must create the Google Cloud project, consent screen, privacy policy and domain verification, and may face Google review for the scope. Start the account setup early because review time is outside our control. The QR flow here may even reuse our session UI.
4. **Google Drive Picker (1.5-2 days)** and **OneDrive v8 (2-3 days)**: only if customers ask.
5. **Do not build**: iCloud (no API), Instagram/Facebook personal import (not available), Flickr (small audience, commercial key).

Cross-cutting: all third-party imports must download the bytes in the browser (tokens live there), then push through the existing `uploadPhoto` so previews, size limit (30 MB) and low-resolution checks stay in one place. A privacy policy page naming each provider is needed for the Google and Microsoft consent screens.
