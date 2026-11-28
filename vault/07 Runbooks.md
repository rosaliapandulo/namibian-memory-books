---
type: hub
area: tools
status: hand-written
tags: [area/tools, hub, runbook]
path: tools/
updated: 2026-11-28
---

# 07 Runbooks

Back to [[00 Home]]. Plain steps for the client PC. The owner is not technical: do the setup yourself instead of handing steps over, and ask only before anything destructive.

## Dev server

- Run it with Node, never Bun, on port 8080: `npm run dev` (Vite). The project folder is on OneDrive; if a command cannot find git or node, check the PATH first.
- Open `http://localhost:8080`.
- Tests: `npx vitest run`. Types: `node node_modules/typescript/bin/tsc --noEmit -p .`. Lint: `npm run lint`.

## Preview mode (sign-in off)

- Put `VITE_DISABLE_AUTH=true` in the git-ignored `.env.local`, then restart the dev server. Never in a production build. See [[Lib dev-auth]].
- In preview mode the admin is locked to requests that really come from this PC. A tunnel visitor is not local ([[Lib local-request]]).
- Prices show as labelled test prices. Test data for the preview site (a price set, a coupon, a gift card) is set up and removed with `tools/ui-audit/preview-data.mjs`, see [[Tools index]].
- To go live, remove the variable and delete `src/lib/dev-auth.ts` and its uses ([[Doc environments-and-go-live]]).

## The client link (ngrok)

- The client sees the dev server through an ngrok tunnel to port 8080 (the EU region). `vite.config.ts` already allows the ngrok host names.
- The auth token lives on the PC, never in the repo or in these notes.
- Share only the link, not the folder. The admin stays locked to this PC.

## The queue helper

A small helper outside this repository takes the owner's requests from the shared queue and shows a live preview, so the status updates in real time. It is not part of this repo, so there is nothing to build here. If it is needed, ask the owner where it lives. Queue status must stay live (decision in [[08 Decisions log]]).

## Autostart

The dev server and the tunnel are started at login on the client PC (a machine-level setup, not in the repo). If the link is dead, first check that the dev server answers on port 8080, then that the tunnel points at 8080. `node tools/ui-audit/status.mjs` reports the health of the local preview site.

## Backups and pushing

1. Make a backup branch before every push to `dev`: a `backup/<date>` branch from the current state.
2. Never rewrite pushed history (force push, rebase, amend, squash of pushed commits). Lovable syncs from it.
3. No tool names or co-author lines in commit messages, docs or code.
4. Do not edit `supabase/`, `drizzle/`, `.github/`, `package.json`, `bun.lock`, `.env` or `AGENTS.md` by hand.
5. Commit only when the owner asks.

## Browser audit toolkit (`tools/ui-audit`)

Scripts and recipes for looking at the real site in a browser at phone (390), tablet (820) and desktop (1280) widths, on a production build when timing matters. List and purposes: [[Tools index]]. Check whether `tools/ui-audit/RECIPES.md` exists before relying on it. Always look at the console for errors.

## Feature-folder rule

Every feature has a folder in `docs/features/` with a status (`planned`, `building`, `shipped`, `retired`). No folder, no feature. A change that touches code but not its folder is unfinished. See [[Features]] and [[09 How to add a feature]].

## Regenerate this vault

When code, docs or tools change (and always once the final version is concluded):

```
node tools/vault/build-vault.mjs          # rewrite vault/generated and check links
node tools/vault/build-vault.mjs --check  # only check (broken links, secrets, banned words)
```

- The script deletes and recreates only notes that have `generated: true`. Hand-written notes are kept.
- It reads `src/`, `docs/`, `cloudflare/`, `tools/`, `drizzle/schema.ts`, the top of `public/` and root config files. It never reads `.env` files.
- If a hand-written hub links to a note that no longer exists, `--check` names it: fix the hub.
- Open the folder in Obsidian: see `vault/README.md`.
