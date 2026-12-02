# Setting up on another PC

Status and priorities are in [PROJECT.md](../PROJECT.md). This page only says how to get running.

## Get the code

```
git clone https://github.com/rosaliapandulo/namibian-memory-books.git
cd namibian-memory-books
git checkout dev
bun install
```

Add a file `.env.local` containing `VITE_DISABLE_AUTH=true` (demo and development only; never for the live site). Start with Node, not Bun: `npm run dev` (port 8080).

## Branches

| Branch | What it holds |
|---|---|
| `dev` | The current website. Work happens here |
| `redesign/goodness-bindery` | The new design, in progress. Run it on port 8090 |
| `main` | Last updated 13 November. Not current |
| `archive/old-copies-2026-12-02` | Files that existed only in old folders |
| `backup/…` | Restore points |

The helper that took requests from a chat tool is in the separate repository `namibian-dev-queue` (switched off since 2 December).

## What GitHub does not hold

- **Saved books** made in the editor: they are stored by the browser on the PC where they were made.
- **Passwords and keys** for the helper and the public link.
- **Demo shop settings** in `.data/`.

On the owner's PC, the folder `Desktop\NMB move to new PC` holds the settings and notes to carry over, with fuller steps.

## Checks

- Type check: `node node_modules/typescript/bin/tsc --noEmit -p .`
- Tests: `node node_modules/vitest/vitest.mjs run` (about 2,400 tests)
