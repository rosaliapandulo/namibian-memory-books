---
type: hub
area: meta
status: hand-written
tags: [area/meta, hub, architecture]
path: src/
updated: 2026-11-28
---

# 01 Architecture

Back to [[00 Home]].

## Layers, top to bottom

| Layer | Folder | What lives there | Notes |
| --- | --- | --- | --- |
| Routes | `src/routes/` | One file per page, file-based routing. Thin: they read search params, load data and compose components. | [[Routes index]], [[02 Routes map]] |
| API routes | `src/routes/api/` | Server handlers. Each file loads a handler module and the runtime store lazily. | [[API routes]] |
| Components | `src/components/` | `book/` (studio, renderer, clip art, flip book, print sheets), `site/` (header, footer, lists, legal), `admin/` (panels), `ui/` (primitives). | [[Components index]] |
| Book model | `src/lib/book/` | The StudioDesign document, layouts, templates, drafts, print spec. Pure functions, heavily tested. | [[Lib folder book]], [[03 Editor and book model]] |
| Renderer | `src/components/book/BookPage.tsx` and friends | One page renderer used by the editor, the preview, the flip book and the print sheets, so they always match. | [[Component book BookPage]], [[Component book StudioBook]], [[Component book PrintSheets]] |
| Shop server | `src/lib/shop/` | Prices, coupons, gift cards, order pricing. Request handlers take a plain `Request` and are tested without a router. | [[Lib folder shop]], [[04 Shop, prices and orders]] |
| Pricing | `src/lib/pricing/` | Pure pricing logic, the browser price store and the adapter to the shop server. | [[Lib folder pricing]] |
| Phone upload | `src/lib/phone-upload/` | A relay so a phone can send photos to the desktop editor with a QR code. | [[Lib folder phone-upload]] |
| Notifications | `src/lib/notifications/` | Order email wording and the mailer. Sends nothing until email secrets exist. | [[Lib folder notifications]] |
| Server functions | `src/lib/orders.functions.ts` | `placeOrder`, `notifyOrderStatus` and friends, behind sign-in. | [[Server modules]] |
| Tests | next to the code, `src/test/` for setup | Vitest with jsdom. Test first is the rule. | [[Tests map]] |

## Build and hosting

- Framework: TanStack Start. The build uses nitro, with Cloudflare Workers as the target. `vite.config.ts` redirects the server entry to `src/server.ts`, which wraps server-side rendering errors and hands the Worker bindings to the runtime (`setRuntimeEnv`). See [[Config files]].
- The Vite config comes from Lovable's wrapper package. Do not add plugins it already includes, and do not set `ssr.external`.
- Development runs on this PC with Node on port 8080 (never Bun). The client sees it through an ngrok link. See [[07 Runbooks]].
- Live hosting is not decided: Lovable publish is the default, Cloudflare is the plan for our own server data. See [[Doc environments-and-go-live]].

## Managed by Lovable: do not edit

- `supabase/` and `drizzle/`: the schema is changed only by asking Lovable. `drizzle/schema.ts` is intentionally blank.
- Files whose header says they are generated, such as `src/routeTree.gen.ts` and `src/integrations/supabase/types.ts` and `client.ts`.
- `package.json`, `bun.lock`, `.env`, `AGENTS.md`: edited by hand only with the owner's say-so.
- Never rewrite pushed git history: Lovable syncs from it.
- Secrets are never put in the repo. Rules: [[Doc AGENTS]].

## Our own server data: D1 and the adapter pattern

Lovable has no credits, so anything new on the server is ours, on Cloudflare (decision in [[08 Decisions log]]). The pattern is the same each time:

1. A storage interface that says what the feature needs.
2. A file or memory implementation for the dev server (data in the git-ignored `.data/` folder), so nothing has to be set up.
3. A D1 implementation for Cloudflare, chosen automatically when the `nmb_shop` binding is present.
4. A `runtime.server.ts` that picks one. The Worker entry passes the environment in.
5. A browser adapter behind a seam (for prices: `price-store.ts` with `server-price-adapter.ts`), with the old local copy kept as an offline fallback.

Examples: [[Lib shop store server]] and [[Lib shop runtime server]] (prices, coupons, gift cards), [[Lib phone-upload store server]] and [[Lib phone-upload runtime server]] (phone photos, with R2 when a bucket is bound), [[Lib pricing server-price-adapter]] (browser side). Tables are in [[Data model]]; the schema file is `cloudflare/schema.sql`. Docs: [[Doc cloudflare-d1]], [[Doc shop-server]], [[Doc phone-upload-relay]], [[Doc ideas shared-data-and-local-first-drafts]].

The own-server D1 code is tested against `node:sqlite` loaded with the real schema file. Nothing has been run against the live D1 database yet.

## Data in the browser

Drafts, photo blobs and the list of books live in IndexedDB (see [[Lib book local-draft]]), tiny flags in localStorage. A signed-in customer can also save to the account ([[Lib book cloud-save]]).

## Access

Sign-in is Supabase through Lovable. Preview mode turns it off on the dev server only (`VITE_DISABLE_AUTH`, see [[Lib dev-auth]]), and the admin is then locked to requests that really come from this PC ([[Lib local-request]], [[Lib access]]).
