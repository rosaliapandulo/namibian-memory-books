# Workstation personalisation

## Name and one-line job
Workstation personalisation: a Display menu that lets every visitor and editor user choose light, dark or device theme, text size, high contrast, reduced motion, a readable font and underlined links, remembered in their own browser.

## Status
building. Slices S1 (accessibility and theme) and S2 (pins, recents, collapsible sections, hints) are built. S3 (reorderable tool rail) and S4 (task outlines) are built. S5 (account sync) waits until sign-in is on.

## Owner decision
2026-11-28: approved in `docs/ideas/workstation-personalisation.md`, built in slices, S1 first. Book pages keep their size and fonts; only the interface changes.

## Who uses it and where
Everyone. The Display button (sun and moon icon, "Display and accessibility") is in the site header next to Cart, on phone too, and in the editor top bar. The footer keeps a quick light and dark switch that uses the same settings.

## How it works
Pressing the button opens a small panel: Theme (Light, Dark, Same as device), Text size (A, A+, A++), switches for High contrast, Reduce motion, Readable font and Underline links, and "Reset my workspace". Each choice is saved at once in the browser (`nmb-prefs-v1`) and written as an attribute on the page root (`data-theme`, `data-text`, `data-contrast`, `data-motion`, `data-readable`, `data-underline`, plus the `dark` class). CSS at the end of `src/styles.css` does the rest. A tiny script in the page head applies the saved choice before the first paint, so there is no flash. The old `nmb-theme` choice is read once and kept in step, so nobody loses their theme. The print file page is never changed.

## Pins, recents, sections and hints (S2)
Clip art, layouts, cover designs, themes and cover colours get a "Pinned" and a "Recent" row at the top of their panel, hidden when empty and scrollable sideways on phones. A star on each clip art, layout, cover design and theme pins it. A recent is saved only when the item is really used (placed, applied, chosen), 12 shown and 24 kept. Fonts are a short dropdown of four choices, so they have no pins. Collapsible sections remember their state per id: clip art Categories and Art styles, Ready layouts under Across both pages, and Text options for a page text box. Two hints show once: Photos ("Drag a photo onto a page or tap it to place it") and Layouts ("Pick a layout, then tap a photo to swap it"). Closing a hint hides that one for good; "Don't show hints again" and the Show hints switch in the Display menu control all of them.

## Tool rail order (S3)
Each tab in the editor tool rail has a small grip (shown on hover and focus, always on touch screens). Drag a tab up or down (left or right on a phone) and let go: it takes the nearest place. A press must move 6 px before it counts as a drag, so taps and scrolling still work. With a mouse the whole tab is the handle; with a finger only the grip is, and only the grip stops scrolling. Escape puts the tab back. Keyboard: focus a tab and press Alt with an arrow key; a hidden live region says "Moved Photos to position 2 of 4". "Reset tab order" in the Display menu restores the default. The grouping is unchanged: tabs move inside their own group (the main tabs, or the tabs under More), never between groups. Only the order is stored (`railOrder`, empty when it is the default). Unknown ids in a saved order are ignored, new tabs are added at the end and missing ones come back, so a tab is never lost. While dragging, each move writes one transform on the dragged tab; the places of the others are measured once when the press begins.

## Task outlines (S4)
A small card with a title and 3 to 5 plain steps, the current step highlighted, a close button, "Don't show again" and a "How this works" link that always brings it back. "Don't show again" is stored per task in `dismissedHints` as `outline:<task>`. Show hints off in the Display menu stops them appearing by themselves; the link stays. The texts for all 12 pipeline tasks are in `src/lib/book/task-outlines.ts`. Wired now: autofill (arrange summary), many-photo upload (start page), applying a template (theme gallery), preview, order pre-flight, phone upload, print file, spreads and the finishing service (these last three, and the finishing one, show only the link until pressed). Photo import, Word import and narration have text but no screen yet.

## Key files
- `src/lib/prefs/prefs.ts`: the store (versioned, validated, subscribe, React hook, reset).
- `src/lib/prefs/apply.ts`: turns settings into root attributes, and the before-first-paint script.
- `src/lib/prefs/PrefsApplier.tsx`: keeps the root attributes in step after load and on device theme change.
- `src/components/site/DisplayMenu.tsx`: the button and panel (includes the Show hints switch).
- `src/lib/prefs/personal.ts`: pure helpers for pins, recents, collapsed sections and hints.
- `src/lib/prefs/personal-hooks.ts`: React hooks over the store.
- S3: `src/lib/prefs/rail.ts` (pure order helpers), `src/components/book/RailReorder.tsx` (drag, keyboard, live region, grip), `railGroups` in `src/lib/book/simple-mode.ts`, wired in `BookStudio.tsx`, "Reset tab order" in `DisplayMenu.tsx`, grip styles at the end of `src/styles.css`.
- S4: `src/lib/book/task-outlines.ts` (texts), `src/components/book/TaskOutline.tsx`, wired in `ArrangePanel.tsx`, `create.tsx`, `DesignGallery.tsx`, `BookStudio.tsx` (preview), `OrderBookDialog.tsx`, `PhoneUploadDialog.tsx`, `print.tsx`, `SpreadEditor.tsx`.
- `src/components/book/PinStar.tsx`, `QuickRow.tsx`, `CollapsibleSection.tsx`, `Hint.tsx`: the S2 parts.
- Wired into `ClipartPicker.tsx`, `LayoutLibrary.tsx`, `DesignGallery.tsx`, `SpreadEditor.tsx` and `BookStudio.tsx`.
- `src/components/site/ThemeToggle.tsx`: footer light and dark switch, same store.
- `src/components/site/SiteHeader.tsx`: header placement.
- `src/components/book/BookStudio.tsx`: editor top bar placement.
- `src/routes/__root.tsx`: loads the head script and the applier.
- `src/styles.css`: the block "Personal display settings" at the end.

## Data and API
Browser storage only: `nmb-prefs-v1` (JSON, under 4 KB, nothing sensitive) and the old `nmb-theme` key (kept in step for light and dark). In use since S2: pins and recents (kinds clipart, layout, template, theme, colour), collapsed (only closed sections are stored), hintsOff and dismissedHints. railOrder is in use since S3 and outline dismissals share dismissedHints. No server calls.

## Design rules that apply
`docs/design-language.md` (Dune Paper colours, 44px touch targets, sentence case, no filler lines, reduced motion). High contrast tokens are checked in `src/styles.contrast.test.ts`.

## Tests
- `src/lib/prefs/prefs.test.ts`: validation, migration, size limit, blocked storage, subscribe, reset.
- `src/lib/prefs/apply.test.ts`: attribute mapping and that the head script agrees with it.
- `src/lib/prefs/personal.test.ts`: recents, pins, collapsed and hint helpers, with damaged data.
- `src/components/book/personal-ui.test.tsx`: star, quick rows, collapsible section, hint.
- `src/components/site/DisplayMenu.test.tsx`: controls, saving, reset, Escape and focus return, 44px targets.
- `src/components/site/SiteHeader.test.tsx`: Display button placement.
- `src/lib/prefs/rail.test.ts`: order helpers, damaged data, moves, drag maths, wording.
- `src/lib/book/task-outlines.test.ts`: every task has 3 to 5 steps, none over 90 characters, no em dashes.
- `src/components/book/rail-and-outline.test.tsx`: keyboard moves and announcement, drag threshold, Escape, touch outside the grip, outline close, "Don't show again", link, hints off.
- `src/styles.contrast.test.ts`: high contrast light and dark reach 7:1 for text and 3:1 for borders and focus.

## How to verify
1. Open the home page. Press the Display button in the header. The panel opens, every row is at least 44px tall.
2. Pick Dark, reload. The page is dark from the first paint.
3. Pick A++. Interface text grows. Open `/create`, book pages stay the same size.
4. Turn on High contrast in light and dark. Text is clearly darker or lighter, borders visible.
5. Press Tab to the button, Space opens, arrow keys move in Theme, Escape closes and focus returns to the button.
6. "Reset my workspace" returns everything to the defaults.
7. Check at 390 px wide: button visible next to Cart, panel fits.

9. Rail: hover a tab and see the grip; drag Photos below Text; the panel does not switch; reload and the order is kept. Focus a tab and press Alt+Down; the order changes and focus stays. Display menu, Reset tab order: default again.
10. Outlines: press Autofill in Photos and see the steps; close it, press "How this works", press "Don't show again", reload, only the link shows. Turn Show hints off, open Preview, only the link shows.

## Print and performance notes
No effect on print. Head script is under 800 bytes. Readable font uses self-hosted Atkinson Hyperlegible and Lexend, loaded only when the switch is on.

8. In the editor: pin a layout and a clip art, reload, both rows are still there. Use items and Recent fills. Collapse Ready layouts or Categories, reload, still collapsed. Close a hint; turn Show hints off in Display and none appear.

## Known limits
- Text size scales rem based text; the few fixed pixel sizes (for example 15px nav links) stay as they are.
- Settings follow the browser, not the person, until S5.
- Pins and recents follow the browser (S5 adds sync). The cover design and theme rows were not checked by eye in the browser.
- Readable font applies to the interface, not to book text.

- Touch dragging was not tried on a real touch screen (the browser tools only send mouse events); the grip styles for touch screens are untested by eye.
- Tabs cannot be moved between the main group and More. Alt+Left and Right work on every rail, Up and Down too, whatever the direction.
- Drag long-task measure (this PC, low memory): 0 long tasks over a 60-move synthetic drag, handler median 0.3 ms, worst 8 ms. Runs made while other agents were busy showed long tasks that also appeared with no drag at all.
- The second (classic shell) rail is not reorderable.

## Open questions
Atkinson Hyperlegible is first in the readable stack, Lexend second. Owner may prefer the other.

## Changelog
- 2026-11-28: S3 built (reorderable tool rail, keyboard moves, Reset tab order) and S4 built (task outlines for 9 screens, texts for all 12 tasks).
- 2026-11-28: S2 built (pins, recents, collapsible sections, hints, Show hints switch).
- 2026-11-28: S1 built (store, Display menu, head script, high contrast, header and editor placement).
