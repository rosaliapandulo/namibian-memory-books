# Namibian Memory Books vault

A folder of linked notes that explains the whole repository: pages, components, the book model, the shop server, the data, tests, docs and tools. It is for people and for anyone new to the project.

## Open it in Obsidian

1. Install Obsidian (free) from obsidian.md.
2. Start it, choose **Open folder as vault**, and pick this `vault/` folder.
3. Open the note **00 Home**. Use the graph view (colours show the area) and the backlinks pane.

The folder already holds a small `.obsidian/` settings folder so it opens with the graph colours set. Any Markdown reader also works; links are `[[wiki links]]`.

## What is in it

- `00 Home` to `10 Glossary`: hand-written hubs. Edit these freely. They are never overwritten.
- `generated/`: notes written by a script, one per route, component, lib module, API route, test and document, plus indexes (routes, API, data model, tests map, docs index, features, tools). Each has `generated: true` in its properties. Do not edit them: the next run replaces them.

## Regenerate

From the repository root, with Node 20 or newer:

```
node tools/vault/build-vault.mjs            # rewrite vault/generated and check the links
node tools/vault/build-vault.mjs --check    # only check: broken links, secrets, banned words, size
```

Run it whenever code or docs change, and once more when the final version of the product is concluded. It deletes and recreates only notes that have `generated: true`; hand-written notes are kept. It reads `src/`, `docs/`, `cloudflare/`, `tools/`, `drizzle/schema.ts`, the top level of `public/` and the root config files, and never reads `.env` files. If `docs/features/` or `tools/` appear later, the next run picks them up. If a hand-written hub links to a note that no longer exists, `--check` names it.

The vault is committed to git. Keep it under about 2 MB.
