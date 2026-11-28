# Admin lock to local PC

## Name and one-line job
Admin lock to local PC: while preview mode (sign-in off) is on, the admin pages and admin shop routes work only on the computer that runs the site, so anyone using the public ngrok link can never reach the admin.

## Status
building. The code is in place and has unit tests (found in the repository on 2026-11-28 while writing this folder). It has not been verified in a browser through the real ngrok link, and the Diagnose panel text and Admin hiding need a browser check.

## Owner decision
2026-11-28: the owner wants the admin locked to the owner's own computer in preview mode. The decision is written in the build request for this folder; no other document in the repository records it.

## Who uses it and where
The owner, on `/admin` and in the shop admin routes (`PUT /api/shop/prices`, coupons, gift cards). Visitors on the public link must see no admin content and get refused by the routes.

## How it works
In preview mode there is no real role to check, so the preview visitor counts as admin, but only for a request that really came from this computer. `isLocalRequest` fails closed: it says "not local" when the request carries any forwarding header (`x-forwarded-*`, `ngrok-*`, `forwarded`, `via`, `cf-connecting-ip` and similar), when the address in the URL or the Host header is not exactly `localhost`, `127.0.0.1` or `[::1]`, or when the socket peer address is known and is not loopback. The server routes use this through `previewAdminFor`. The page uses `useIsAdmin`, which in preview mode returns admin only when the browser address is a local name; the Diagnose panel and the access table explain this in plain words. With sign-in on, none of this applies: the database role check decides.

## Key files
- `src/lib/local-request.ts`: `isLocalRequest` and `isLocalHostname`.
- `src/lib/shop/admin.server.ts`: `previewAdminFor` and the admin check for the shop routes.
- `src/lib/auth.tsx`: `useIsAdmin` and `useHostIsLocal`.
- `src/lib/access.ts`: the route access table and plain reasons, including the preview rule.
- `src/components/admin/DiagnosePanel.tsx`: shows who the visitor is and why a page is open or closed.
- `src/lib/dev-auth.ts`: the preview mode switch the rule depends on.
- `docs/shop-server.md`: describes the admin check (partly out of date about preview mode).

## Data and API
No storage. It affects all `/api/shop/*` admin routes and the visibility of `/admin`.

## Design rules that apply
`docs/design-language.md` section 7 (say plainly why something is closed).

## Tests
- `src/lib/local-request.test.ts`: look-alike hosts, forwarding headers, peer addresses.
- `src/lib/shop/admin.server.test.ts`: admin result for local, remote and sign-in cases.
- `src/lib/access.test.ts`: route access and reasons.
- `src/components/admin/DiagnosePanel.test.tsx`: the panel with a local and a remote host.

## How to verify
1. On the owner's PC open `http://localhost:8080/admin`. Must be visible: the admin console.
2. Open the same path through the ngrok link on a phone. Must be visible: "This page is for administrators only." and no admin data.
3. From the phone, call `PUT /api/shop/prices` (or open Admin actions). Must be visible: refused with 403 and prices unchanged.
4. Open `http://127.0.0.1:8080/admin` on the PC. Must be visible: admin works.
5. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
None.

## Known limits
- Only preview mode is covered; the sign-in path relies on the existing role check, which has no automated end to end test.
- The check trusts that a tunnel always adds forwarding headers; a reverse proxy that strips them in front of the dev server would defeat it. The server also checks the socket address when the runtime exposes it.
- Not yet checked through the real ngrok link.

## Open questions
- Should the lock stay when the live site goes up, or be removed with preview mode (it has no meaning once sign-in is on)?

## Changelog
- 2026-11-28: folder written; code found already present with unit tests.
