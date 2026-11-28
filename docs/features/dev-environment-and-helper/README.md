# Dev environment and helper

## Name and one-line job
Dev environment and helper: how the development copy of the shop runs on the client PC (preview mode, dev server on Node, the public ngrok link) and the separate helper that edits the site from the client's chat requests.

## Status
shipped. It runs on one PC; if that PC sleeps or restarts the client sees nothing until it comes back.

## Owner decision
Not recorded as a dated decision in this repository. The environment table and rules are in `docs/environments-and-go-live.md`. The helper and its queue are a separate project on the same PC (see Key files).

## Who uses it and where
The developer and the client. The client opens the public ngrok link to see the development copy. The helper is used by the client indirectly, through requests typed in a chat that the helper turns into edits on the `dev` branch.

## How it works
1. Preview mode: with `VITE_DISABLE_AUTH=true` in the git-ignored `.env.local` (or `.env.demo.local` for a demo build), and only in Vite dev mode or a `--mode demo` build, `AUTH_BYPASS` is true. The app then acts as if a local preview visitor is signed in, keeps the cart and orders in this browser's `localStorage`, writes nothing to Supabase and shows a "Preview mode: sign-in off" tag. A normal production build can never turn it on.
2. Dev server: `vite dev` on port 8080 with `--strictPort`, started with Node (not Bun) from `node_modules/vite/bin/vite.js`. The Vite config allows hosts ending in `.ngrok-free.app`, `.ngrok-free.dev` and `.ngrok.app`.
3. Public link: ngrok in the EU region points at `http://127.0.0.1:8080` (not `localhost`, which adds about 0.2 seconds per request on Windows). The Admin page and the shop admin routes refuse requests that arrive through the tunnel (see admin-lock-to-local-pc).
4. Demo build: `NITRO_PRESET=node-server npx vite build --mode demo`, then `PORT=4173 node .output/server/index.mjs`, with ngrok pointed at `http://127.0.0.1:4173` (`docs/photobubble-gap-list.md`).
5. Helper and autostart (outside this repository, in `C:\dev\namibian-dev-queue`): a shortcut named "Namibian Memory Books helper" in the Windows Startup folder runs `scripts\autostart.ps1` hidden when Windows signs in. The script keeps one copy running, waits up to five minutes for the internet, switches the site folder to the `dev` branch if needed, starts the dev server on port 8080 if it is not answering, starts the ngrok tunnel if none is running, then runs the helper (`bun run worker`) and restarts it if it stops. Everything is logged to `logs\autostart.log` in that folder. It checks every minute that the tunnel and the website are still up and restarts them.
6. In live preview mode the helper edits the website folder directly on the `dev` branch, commits and pushes nothing, refuses protected files (`package.json`, lock files, `supabase/`, `.env`) and lists every change so it can be undone. Its requests wait in a separate Supabase project that must never share the website's database.

## Key files
- `src/lib/dev-auth.ts`: preview mode switch, preview user, preview cart and orders.
- `src/lib/local-request.ts`: tells whether a request truly came from this computer.
- `src/lib/shop/admin.server.ts`: admin check that uses it.
- `vite.config.ts`: dev and preview settings, including the ngrok allowed hosts.
- `src/lib/launch-readiness.ts`: lists "preview mode off" as a launch item.
- `docs/environments-and-go-live.md`: environments, settings and go-live order.
- `docs/photobubble-gap-list.md`: how to remove preview mode and build the demo.
- `docs/tech-debt-audit.md`: item TD-023, the single-PC risk.
- `tools/ui-audit/preview-data.mjs`: seeds and cleans test prices, a coupon and a gift card on the local server.
- Outside the repository, not checked by the test: `C:\dev\namibian-dev-queue\README.md`, `C:\dev\namibian-dev-queue\scripts\autostart.ps1`, `C:\dev\namibian-dev-queue\docs\WORKER.md`.

## Data and API
Preview data lives in `localStorage` of the browser. The dev shop server keeps `.data/shop/shop.json` and `.data/phone-uploads/` (both git-ignored). Secrets are in git-ignored `.env.local` and in the helper's own `.env`; never paste them into chat, docs or code.

## Design rules that apply
None. (Preview mode shows a visible tag so nobody mistakes it for the live site.)

## Tests
- `src/lib/local-request.test.ts`: the local-request rules.
- `src/lib/shop/admin.server.test.ts`: admin check in preview mode and with sign-in.
- `src/lib/launch-readiness.test.ts`: the launch item for preview mode.
- `src/lib/access.test.ts`: which pages need which role, including preview mode.

## How to verify
1. On the client PC open `http://localhost:8080`. Must be visible: the site with the "Preview mode: sign-in off" tag in the top strip.
2. Open the ngrok link on a phone. Must be visible: the same site; `/admin` must not show admin content.
3. Restart Windows and sign in without opening anything. Within a few minutes the site and the link must answer again (check `logs\autostart.log` in the queue folder).
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
The dev server loads about 230 modules and is slow the first time (16 seconds measured cold); a production build loads 37 files (`docs/editor-performance.md`). Do not judge page speed from the dev server.

## Known limits
- One PC runs the dev server, the tunnel and the helper (tech-debt item TD-023). If it sleeps, restarts, or the ngrok address changes, the client sees nothing.
- The helper runs AI-written code on the client PC.
- The autostart script and the helper are not in this repository, so this folder describes them from reading the scripts on 2026-11-28 and cannot check that they stay as described.
- The pre-launch copy (`pre-dev`) is on hold.
- Nothing here has been checked for a second PC beyond what `docs\DEV-PC-HANDOFF.md` in the queue folder says.

## Open questions
- Who looks after the client PC, ngrok and the helper if the developer is away (tech-debt audit, open question 12)?

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
