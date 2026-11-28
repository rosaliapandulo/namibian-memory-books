# Workstation personalisation

## Problem Statement
How might we let every visitor and every editor user set up the site and the editor the way they work (light or dark, readable, their favourite things close at hand, panels arranged), without accounts and without slowing the page on a weak connection?

## Owner request (28 Nov 2026)
1. Light and dark toggle in meaningful, easy-to-find places, plus accessibility tools.
2. Most used and last used items per user (clip art, layouts, fonts, colours, templates) shown first while editing.
3. Star or pin favourites.
4. Drag and drop to reposition the editor tabs, only if it is cheap in resources.
5. Collapsible sections under each tab, remembered.
6. Hints that can be dismissed, and a short outline for heavy tasks. List the heavy tasks and add them to the development pipeline.

## Recommended Direction
One small preferences store per browser (a versioned JSON in localStorage, well under 50 KB, nothing sensitive), read by a few small components. No accounts at first; when sign-in is on, the same JSON can be copied to our own server store keyed by the account, so a customer's workstation follows them to another device. Everything is optional and has a "Reset my workspace" button.

Build in slices, each shippable alone:
- **S1: Accessibility and theme.** One "Display" menu (an icon button) in the header and in the editor top bar: light, dark or follow the device; text size (100, 115, 130 percent); high contrast; reduce motion; readable font (Atkinson Hyperlegible or Lexend once the font library exists); underline links. Settings are written as attributes on the page root so CSS does the work, and applied before first paint to avoid a flash. The footer toggle stays as a second place.
- **S2: Recents, favourites, collapsible sections, dismissible hints.** The last 12 used and a star per item for clip art, layouts, templates, fonts and colours, shown as a "Pinned" and "Recent" row at the top of the matching panel. Each panel section can be collapsed and the state is remembered. A small hint component with a stable id, a close button, "Don't show again" and a global "Hints on or off" in the Display menu.
- **S3: Reorderable tool rail.** Drag with plain pointer events (no library, no extra weight) and a keyboard alternative (focus a tab, Alt plus Arrow keys), with a visible grip and a reset. Only the order and which tabs sit under More are stored.
- **S4: Heavy task outlines.** A small step list with progress for tasks that take time or have consequences, shown the first time, dismissible, and always available from a "How this works" link.
- **S5: Account sync** (after sign-in is on): same JSON, our own server store, last write wins.

## Heavy tasks that get an outline (the pipeline list)
1. Autofill and "Re-arrange all photos" (what moves, how to undo).
2. Uploading many photos (resizing, progress per photo, cancel, what happens offline).
3. Applying a template to a book that already has photos (what is kept, what is replaced, the placeholder words).
4. Preview and flip-through (first load, sound, tour).
5. Order with the pre-flight check (low resolution photos, unreplaced sample pictures, empty pages; warn but allow).
6. Phone upload by QR code (scan, choose, wait, appears here).
7. Print file page (Save as PDF settings, bleed).
8. Photo import from other places (later).
9. Word import and text flow (phase C).
10. Spreads and linked text frames (phase A).
11. Read-aloud narration (children's books, phase B).
12. The finishing service request.

## Key Assumptions to Validate
- [ ] Per-browser storage is enough for most customers. Test: ask in the suggest box whether people use two devices.
- [ ] Drag and drop with pointer events costs almost nothing. Test: measure long tasks while dragging on a mid-range phone.
- [ ] People notice a Display menu in the header. Test: the browser audit recipe, then watch whether the footer toggle is still used.
- [ ] Recents and favourites are used. Test: count pins in the (opt-in, anonymous) suggest context only, no analytics.

## MVP Scope
In: S1 now (store, Display menu, theme, text size, contrast, motion, readable font, header and editor placement, no flash). S2 next. Out until later: rail reordering (S3), task outlines (S4), account sync (S5).

## Not Doing (and Why)
- Accounts for preferences now: sign-in is off, and the store works without it.
- Free-floating or dockable panels: heavy, fragile on phones.
- A drag and drop library: pointer events are enough and add no weight.
- Recommendation by AI or usage analytics: recents and stars are explicit and private.
- Tooltips on everything: hints appear once, where a task is new or heavy, and can be switched off.
- Per-user themes beyond light, dark and contrast: the Dune Paper look stays one design.
- Cloud sync before accounts exist.

## Open Questions
- Should the readable font option use Atkinson Hyperlegible or Lexend by default? (Both come with the fonts task.)
- Should text size also resize the book pages in the editor, or only the interface? (Proposal: interface only; book text is part of the design.)
