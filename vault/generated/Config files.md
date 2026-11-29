---
type: index
area: config
status: generated
tags: [area/config, index]
path: .
updated: 2026-11-29
generated: true
---

# Config files

Root configuration. `.env` files hold secrets and are never read by the vault script.

| File | What it is |
| --- | --- |
| `package.json` | Scripts and dependencies. Never edited by hand in this project (owner rule). |
| `vite.config.ts` | Vite and TanStack Start config; the server entry is src/server.ts; ngrok hosts allowed. |
| `vitest.config.ts` | Vitest: jsdom, globals, setup in src/test/setup.ts, the @ alias. |
| `tsconfig.json` | TypeScript strict options, @/* alias to src/*. |
| `eslint.config.js` | ESLint rules. |
| `components.json` | Shadcn component registry settings. |
| `drizzle.config.ts` | Drizzle config (Lovable managed). |
| `bunfig.toml` | Bun settings. The dev server is run with Node, never Bun. |
| `.prettierrc` | Prettier style. |
| `.gitignore` | Ignored files: .data/, .wrangler/, .env files with .local. |
| `README.md` | Project brief and Lovable notes. |
| `roadmap.md` | Checklist of what is built and what is open. |
| `AGENTS.md` | Rules for working in the repo, including what Lovable manages. |

## npm scripts

| Script | Command |
| --- | --- |
| `dev` | `vite dev` |
| `build` | `vite build` |
| `build:dev` | `vite build --mode development` |
| `preview` | `vite preview` |
| `lint` | `eslint .` |
| `format` | `prettier --write .` |
| `test` | `vitest run` |
| `test:watch` | `vitest` |

Dependencies: 63 runtime, 25 dev.

## Other top-level folders

- `src/`
- `docs/`
- `cloudflare/`
- `tools/`
- `drizzle/`
- `supabase/`
- `public/`
- `work/`

Back to [[Generated index]].
