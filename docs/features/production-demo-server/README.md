# Production demo server

## Name and one-line job
Production demo server: a fast, stable, production-mode copy of the shop for client demos, so the client does not judge the site by the slow development server.

## Status
planned. No document in the repository describes this feature in detail; this folder is a starting point to be confirmed with the owner.

## Owner decision
Not recorded in the repository. The feature name was supplied in the request that created these folders. What it should contain is inferred from the existing demo build recipe and the measured dev server slowness, and must be confirmed with the owner.

## Who uses it and where
The client and the owner, through a public link; the developer sets it up.

## How it works
What exists today: the client sees the development server (Vite dev on port 8080) through ngrok. It loads about 230 modules and took up to 16 seconds cold, while a production build loads 37 files (`docs/editor-performance.md`). A local demo build recipe exists: `NITRO_PRESET=node-server npx vite build --mode demo`, then `PORT=4173 node .output/server/index.mjs`, with ngrok pointed at `http://127.0.0.1:4173` and preview mode on through `.env.demo.local` (`docs/photobubble-gap-list.md`).

Planned (to confirm): run that demo build as a service that starts with the PC and is rebuilt when the `dev` branch changes, behind the same admin lock (see admin-lock-to-local-pc), with the dev server kept for building.

## Key files
Existing files this work will use:
- `src/lib/dev-auth.ts`: preview mode, also enabled by `--mode demo`.
- `src/lib/local-request.ts`: keeps the admin off the public link.
- `vite.config.ts`: the ngrok allowed hosts for dev and preview.
- `docs/photobubble-gap-list.md`: the demo build recipe.
- `docs/environments-and-go-live.md`: environments table.
- `docs/editor-performance.md`: why the dev server feels slow.
New files are not named yet (to be created): a start and rebuild script (outside the source tree, as the helper scripts are).

## Data and API
The demo server keeps data in `.data/` like the dev server. It must not point at live Supabase data.

## Design rules that apply
None.

## Tests
To be decided. A smoke check (build succeeds, home page and `/api/shop/prices` answer) is the minimum.

## How to verify
Acceptance checks (to run when built):
1. Open the public link after a PC restart. Must be visible: the shop within a few seconds, with the preview tag.
2. Change a file on the `dev` branch. Must be visible: the demo shows the change after the rebuild.
3. Open `/admin` through the public link. Must be visible: no admin content.
4. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
The point of the feature is speed: a production build with compression at the tunnel, no module-by-module loading.

## Known limits
- Nothing built and the intent is not confirmed.
- A built copy does not update itself; stale demos are a risk.

## Open questions
- Is this what the owner means by a production demo server?
- Who restarts it, and on which PC?

## Changelog
- 2026-11-28: folder written as planned.
