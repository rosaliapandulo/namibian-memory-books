# Editor upgrade design: from basic to industry standard (2026)

Status: proposal, 16 Nov 2026. Written after a full customer walkthrough (screenshots in the audit notes) and a review of
the load-bearing code. Scope: the book studio (`src/components/book/*`, `src/lib/book/*`), not payments or accounts.

## 1. Where we are (observed)

| Area | Today | Industry baseline (Canva, Mixbook, Shutterfly, Photobubble) |
| --- | --- | --- |
| Clip art | 10 one-colour Namibia SVGs + 8 icon shapes in one flat grid. Move, resize, rotate, one of 5 palette colours. | Searchable library with categories, 2-3 colour recolouring, flip, opacity, layering, favourites and recents, thousands of items |
| Autofill | Fills existing empty photo slots only. "4 didn't fit" on a fresh book. Never adds pages or picks layouts. | Places every photo, adds pages, picks layouts by photo count and orientation, keeps order or sorts by date |
| Starter book | A cover theme gives a book with 1 interior page; a blank book gives 20 empty caption-only pages. | Starts at the minimum printable page count with sensible mixed layouts, or an AI/auto layout draft |
| Tool panels | Text, Background and Clipart rail buttons open the same "Page design" panel. | One focused panel per tool |
| Cover thumbnails | Theme picker shows stock mock-up photos with text laid over them. | Thumbnails are the real renderer output with sample content |
| Draft storage | One IndexedDB slot; every edit re-writes the whole draft including all original photo blobs. Opening a saved book overwrites the slot without asking. | Multiple projects, autosave of the small document only, photos stored once |
| Help | None. | First-run coach marks, contextual tips, empty-state guidance |
| Page shapes | Square only. | Landscape, portrait, A4, mini |
| Decoration | Clip art only. | Stickers, frames, masks, text effects (curve, shadow, outline), backgrounds and patterns |

## 2. Requirements

Functional (in priority order):
1. Clip art: categories, search, recolour (2-3 colours), flip, opacity, layer order, recents and favourites.
2. Autofill v2: place all photos, add pages, choose layouts, with an undo step and a preview of the plan.
3. A sensible starter book (minimum printable pages, mixed layouts) so a new customer sees a nearly finished book.
4. One panel per tool; remove duplicated content.
5. Real cover thumbnails drawn by our own renderer.
6. Safe draft storage: multiple drafts, no silent overwrite, cheap autosave.
7. First-run help tips.
8. Non-square pages (landscape, A4 portrait), then stickers, frames and text effects.

Non-functional:
- Works on a slow, unreliable Namibian connection: nothing in the editor may need the network except account save.
- Editor stays responsive with 100 photos: autosave under 50 ms of main-thread work per edit.
- First editor load stays small: clip art packs load on demand.
- No change to the Supabase schema (Lovable-managed). The design document is already a free-form `jsonb` column, so
  every change must be additive and optional inside that JSON.
- Old drafts and saved books must keep opening unchanged.
- The client (non-technical) asks for changes through ChatGPT and a helper edits the code. Assets and registries must be
  plain data files so "add a flamingo" or "rename this cover" is a small, safe edit.

## 3. Architecture

```
                 ┌──────────────────────────┐
  Tool rail ───▶ │  ToolPanel registry      │  one component per tool (Photos, Text, Background, Clipart, ...)
                 └────────────┬─────────────┘
                              │ reads/writes
                 ┌────────────▼─────────────┐        ┌────────────────────────────┐
                 │  StudioDesign (JSON)     │◀──────▶│  Draft store v2 (IndexedDB) │
                 │  pages, items, covers    │        │  drafts | photos | meta     │
                 └────────────┬─────────────┘        └────────────────────────────┘
                              │ same renderer for editor, preview, thumbnails
                 ┌────────────▼─────────────┐
                 │  Page renderer           │◀── Asset registry (clipart, stickers, frames)
                 └──────────────────────────┘      lazy-loaded SVG packs, one file per pack
```

### 3.1 Asset registry (clip art, stickers, frames)
- `src/assets/library/manifest.ts`: one array of `{ id, name, pack, category, tags[], layers: 1..3, aspect }`.
- Each pack (`namibia-places`, `namibia-wildlife`, `shapes`, `celebration`) is a separate module that exports the
  SVG for each id. Packs are dynamic `import()`s, so only the opened category downloads (small, cached by the browser).
- Multi-colour recolouring without a design tool: every SVG layer uses a CSS variable fill (`fill="var(--c1)"`,
  `var(--c2)`, `var(--c3)`); the item stores up to three colours.
- Search: client-side over `name + tags`, lower-cased, prefix match. No server needed.
- Recents and favourites: `localStorage` now; a small `user_prefs` row later only if Lovable adds the table.

### 3.2 Item model (additive, all optional)
Existing `CoverItem` stays. Add:
```ts
flipX?: boolean;          // mirror horizontally
opacity?: number;         // 0.1 to 1, default 1
colours?: [string?, string?, string?];  // replaces the single `colour` for library items
assetId?: string;         // library id; `decoration` remains for legacy items
```
Rules: missing field = old behaviour; renderer reads `assetId ?? decoration`; migrations are not needed.

### 3.3 Autofill v2 (pure function, easy to test)
`planAutofill(design, photoIds, photoMeta)` returns a plan, `applyAutofill(design, plan)` returns a new design.
1. Sort photos by chosen order (default: upload order; option: date taken).
2. Greedy pack: group 1, 2 or 3 photos per page using orientation (landscape pairs, portrait pairs, one hero per
   chapter) and the layout registry (`LayoutLibrary`) filtered by slot count and orientation.
3. Add pages until all photos are placed, never below the minimum printable count, then fill the remaining pages with
   caption-only layouts so the book still prints cleanly.
4. One undo step. A toast says "Placed 18 photos on 9 pages. Undo."

### 3.4 Starter recipes
A theme carries a `starterPages` recipe (array of layout ids). Selecting a theme creates those pages (target: the
minimum printable count). Blank book keeps the empty option but with mixed layouts rather than all caption-only.

### 3.5 Draft store v2
Today: one record `current` holding every photo blob, rewritten on every change.
Target:
- `drafts` store: small JSON (design, title, photo ids), debounced write (400 ms) and flushed on page hide.
- `photos` store: one record per photo id, written once when added, deleted when removed.
- `meta` store: list of drafts (id, title, updated) so a customer can keep several books on one device.
- Opening a saved account book creates or replaces a named draft only after confirmation.
- Migration: on first open of v2, split the old `current` record.

### 3.6 Panels
Extract each tool into its own component under `src/components/book/panels/`. `BookStudio.tsx` (500+ lines) keeps
state and the canvas only. This also makes the helper's edits safer (small files, one concern each).

### 3.7 Thumbnails
Render theme and cover thumbnails with the same `StudioBook` cover renderer, using sample text and a neutral
placeholder photo. No more stock mock-up photographs with text on top. Cache the rendered markup per theme.

### 3.8 Page shapes
Add a `format` to the design (`{ id: "square-20" | "landscape-a4" | "portrait-a4", aspect }`). The renderer already takes
`aspect`; the work is layout geometry per aspect (percentage rectangles, so they scale) and the order dialog. Do this
only after the printer confirms trim sizes and bleed.

### 3.9 Help tips
`useCoachMarks(["rail","photos","pages","preview"])`: four dismissible tips, shown once, flag in `localStorage`.
Respect `prefers-reduced-motion`; every tip reachable by keyboard.

## 4. Phased plan

| Phase | Content | Size | Risk |
| --- | --- | --- | --- |
| 1 | Clip art controls (flip, opacity, search, categories) and recolour; split Text/Background/Clipart panels; Escape closes preview | 1 day | Low |
| 2 | Autofill v2, starter recipes, the "20 printed pages" warning with a "fill remaining pages" action | 2 days | Medium (layout choice quality) |
| 3 | Draft store v2 (debounced autosave, photos once, multi-draft, no silent overwrite) | 1-2 days | Medium (migration of live drafts) |
| 4 | New illustration packs: wildlife, places, celebration, borders; redraw the 10 Namibia pieces as 2-3 colour art | 2-3 days (art time) | Low |
| 5 | Real cover thumbnails; first-run tips | 1 day | Low |
| 6 | Stickers, frames, text effects; non-square pages (after printer specs) | 1 week+ | High |

## 5. Trade-offs

- Library as code files versus a database table: files keep the site fast and offline-friendly and fit the ChatGPT-driven
  helper; a table would let the client add art without a deploy, but needs a Lovable schema change and an admin UI. Start
  with files, revisit when the library passes a few hundred items.
- CSS-variable recolouring versus per-item SVG strings: variables are tiny and themeable but limit art to 3 colours;
  enough for clip art, not for illustrations. Illustrations stay fixed-colour and are tagged `recolour: false`.
- Greedy autofill versus an optimiser or AI: greedy is deterministic, testable and instant offline. An AI-grouped
  version (by place or date) can sit on top later as an optional step.
- Debounced autosave risks losing up to 400 ms of work on a crash; flush on `visibilitychange` and `pagehide` removes
  almost all of that risk.
- Dropping the single draft slot is a visible behaviour change for current customers; the migration keeps their one
  draft as "My book".

## 6. Risks and what to revisit
- Illustration quality is an art problem, not a code problem: budget real design time or commission a pack.
- Licensing: only draw or license art we can ship; never copy another brand's stickers.
- Re-check performance with 100 photos on a mid-range phone after phase 3.
- When the library passes about 300 items, move search to a prebuilt index.
