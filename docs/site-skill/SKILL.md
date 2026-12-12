---
name: goodness-bindery-site
description: Read before any work on the Goodness Bindery website or book editor. Who does what, how the site and editor must look, and the rules that must not be broken.
---

# Goodness Bindery: how to work on this site

Where this file disagrees with `docs/design-language.md` or `docs/HANDOVER.md` on colour, corners or layout, this file wins (owner's newer decisions, December 2026). Those files still hold the background detail.

## 1. Who does what

| Role | Who | Does | Does not |
| --- | --- | --- | --- |
| Orchestrator | Claude or Codex | Writes the brief, splits work, reviews the result, reports to the owner | Run big test rounds itself |
| Builder | Claude (Codex when asked, and it has credits) | Writes code, positions things, one visual check of what changed | Re-test what was already checked |
| Tester | Mostly Antigravity CLI | Test suites, route walks, regression checks, audits | Change design decisions |

- One writer in the working folder at a time.
- If a delegate stops (for example out of credits), read what it left in `git diff` and finish it. Do not start over.
- Retry a failed step straight away with a fix. Ask the owner only for real choices or steps that cannot be undone.
- Keep it short and plain when reporting. Save tokens.

## 2. What matters most, in order

1. **The book.** It is the biggest, clearest thing on screen. Nothing sits on top of it.
2. **Stillness.** Keep the book steady while turning pages or using a tray. On tablet and desktop, centre it in the space beside the open tools panel and recentre it when the panel closes.
3. **Visual hierarchy.** One main action per view (blue). Selected state is dark, not blue. Everything else is quiet.
4. **Room to breathe.** Few things per screen, even spacing, no information overload. Cut noise before adding.
5. **Tablet and phone** work as well as desktop. Full screen on tablet.
6. **Realism.** Books, table and room should look physical, not flat or static.

## 3. Look

Reference: the Oura design language (cream paper, serif headings, one action blue). A copy of the analysis may sit at `DESIGN.md` in the repo root. The Oakâme (furniture) sample the owner once pasted is not the reference.

- Action colour: `--cta` `#2A72DE`, only on main actions.
- Warm cream page, white cards, near-black ink. Tokens live in `src/styles.css`; use them, no new hex values.
- Headings Cormorant Garamond, text Jost.
- Corners: 4px (`--radius`). Square or slightly rounded. No pills or circles, except switches, radio buttons and drag handles.
- Shadows mainly on books. 44px touch targets. British spelling, prices as "N$".
- Animations are calm and respect `prefers-reduced-motion`.

### See-through controls (editor over a room scene)
The owner wants translucent, **not frosted**: see-through card colour, thin border, **no backdrop blur** (`--studio-quiet-rail`, `--studio-quiet-control`, `--studio-glass-edge` in `editor-ribbon.css`). Controls should hardly be noticed and blend with the room. Text must stay easy to read.

## 4. Editor

- Layout: top bar, then **one see-through strip** (tools button, front/pages/back tabs, book progress in the middle, appearance and fit/focus on the right), then the book on the table.
- **No footer bar and no side column.** Closed, the tools are only their button in the top strip; the panel opens from it. Under the book, sit the page rail and, on the cover, the cover photo buttons on the left.
- **Page rail** (`StudioPageRail.tsx`, drawn by the owner): tucked away under the book like the tools panel (indicator button in the middle; hover or click to show, pin to keep, pinned takes its own space; same rule for any future panel). Inside, centred: previous arrow, previous page, **current page larger with "Page 18" under it**, next page, next arrow, divider, "Add page" and "Reorganize". No covers in it. A soft see-through panel with light icons and label (owner mockup); Add page and Reorganize are stacked icons that show their names on hover or focus, without shifting the pages.
- No control appears twice. Photos and clip art live only in the tools panel. The rail is the page picker. **Print check was removed** by the owner; do not bring it back to the editor.
- From 768px wide, the open tools panel takes its own left column. Pinning keeps that column open. On phones the tools use a bottom sheet.
- A new control goes into the top strip, the tools panel or the page rail. Never a new bar under the book.
- The book stays on the table while editing and dragging. Book stand handles position and angle.
- The 3D viewing book was tried and rejected. Do not bring it back.
- Never remove an existing editor feature without asking.

## 5. Covers and design browsing

- Every design has a finished cover, at least as polished as the travel books: art or photo, a short line, a title.
- Every design card has a **cover art switcher** (`CoverArtPicker.tsx`; data in `src/lib/book/design-templates.ts`). The chosen art must carry into the book.
- The design view is a **carousel**, not a static grid (`DesignGallery.tsx`, `design-gallery.css`), with a different style per occasion.

## 6. Run and ship

- Dev server: `npx vite dev --port 8080` with Node (never bun). `VITE_GOODNESS_DESIGN_REVIEW=1` shows the slim design preview.
- Checks (tester's job): `npm run build`, `npx tsc --noEmit -p .` (has old errors: add none), `npx vitest run <files>`.
- Merging to `main` puts the site **live** (Cloudflare builds it). Commit, push or merge only when the owner asks.

## 7. Never

- Rewrite pushed git history (Lovable syncs from it). Follow `AGENTS.md`.
- Edit `supabase/`, `drizzle/`, `.env` or generated files by hand.
- Name AI tools in commits, pull requests or documents as authors. No co-author lines.
- Rename or delete a clip art, frame, layout or page id: saved books point at them.
- Invent prices, claims, reviews, dates or contact details.
- Change the colours inside customers' books when the brand changes.
