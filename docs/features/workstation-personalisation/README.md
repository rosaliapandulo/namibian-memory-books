# Workstation personalisation

## Name and one-line job
Workstation personalisation: a Display menu that lets every visitor and editor user choose light, dark or device theme, text size, high contrast, reduced motion, a readable font and underlined links, remembered in their own browser.

## Status
building. Slices S1 (accessibility and theme) and S2 (pins, recents, collapsible sections, hints) are built. S3 (tool rail order), S4 (task outlines) and S5 (account sync) are not started.

## Owner decision
2026-11-28: approved in `docs/ideas/workstation-personalisation.md`, built in slices, S1 first. Book pages keep their size and fonts; only the interface changes.

## Who uses it and where
Everyone. The Display button (sun and moon icon, "Display and accessibility") is in the site header next to Cart, on phone too, and in the editor top bar. The footer keeps a quick light and dark switch that uses the same settings.

## How it works
Pressing the button opens a small panel: Theme (Light, Dark, Same as device), Text size (A, A+, A++), switches for High contrast, Reduce motion, Readable font and Underline links, and "Reset my workspace". Each choice is saved at once in the browser (`nmb-prefs-v1`) and written as an attribute on the page root (`data-theme`, `data-text`, `data-contrast`, `data-motion`, `data-readable`, `data-underline`, plus the `dark` class). CSS at the end of `src/styles.css` does the rest. A tiny script in the page head applies the saved choice before the first paint, so there is no flash. The old `nmb-theme` choice is read once and kept in step, so nobody loses their theme. The print file page is never changed.

## Pins, recents, sections and hints (S2)
Clip art, layouts, cover designs, themes and cover colours get a "Pinned" and a "Recent" row at the top of their panel, hidden when empty and scrollable sideways on phones. A star on each clip art, layout, cover design and theme pins it. A recent is saved only when the item is really used (placed, applied, chosen), 12 shown and 24 kept. Fonts are a short dropdown of four choices, so they have no pins. Collapsible sections remember their state per id: clip art Categories and Art styles, Ready layouts under Across both pages, and Text options for a page text box. Two hints show once: Photos ("Drag a photo onto a page or tap it to place it") and Layouts ("Pick a layout, then tap a photo to swap it"). Closing a hint hides that one for good; "Don't show hints again" and the Show hints switch in the Display menu control all of them.

## Key files
- `src/lib/prefs/prefs.ts`: the store (versioned, validated, subscribe, React hook, reset).
- `src/lib/prefs/apply.ts`: turns settings into root attributes, and the before-first-paint script.
- `src/lib/prefs/PrefsApplier.tsx`: keeps the root attributes in step after load and on device theme change.
- `src/components/site/DisplayMenu.tsx`: the button and panel (includes the Show hints switch).
- `src/lib/prefs/personal.ts`: pure helpers for pins, recents, collapsed sections and hints.
- `src/lib/prefs/personal-hooks.ts`: React hooks over the store.
- `src/components/book/PinStar.tsx`, `QuickRow.tsx`, `CollapsibleSection.tsx`, `Hint.tsx`: the S2 parts.
- Wired into `ClipartPicker.tsx`, `LayoutLibrary.tsx`, `DesignGallery.tsx`, `SpreadEditor.tsx` and `BookStudio.tsx`.
- `src/components/site/ThemeToggle.tsx`: footer light and dark switch, same store.
- `src/components/site/SiteHeader.tsx`: header placement.
- `src/components/book/BookStudio.tsx`: editor top bar placement.
- `src/routes/__root.tsx`: loads the head script and the applier.
- `src/styles.css`: the block "Personal display settings" at the end.

## Data and API
Browser storage only: `nmb-prefs-v1` (JSON, under 4 KB, nothing sensitive) and the old `nmb-theme` key (kept in step for light and dark). In use since S2: pins and recents (kinds clipart, layout, template, theme, colour), collapsed (only closed sections are stored), hintsOff and dismissedHints. Still reserved: railOrder. No server calls.

## Design rules that apply
`docs/design-language.md` (Dune Paper colours, 44px touch targets, sentence case, no filler lines, reduced motion). High contrast tokens are checked in `src/styles.contrast.test.ts`.

## Tests
- `src/lib/prefs/prefs.test.ts`: validation, migration, size limit, blocked storage, subscribe, reset.
- `src/lib/prefs/apply.test.ts`: attribute mapping and that the head script agrees with it.
- `src/lib/prefs/personal.test.ts`: recents, pins, collapsed and hint helpers, with damaged data.
- `src/components/book/personal-ui.test.tsx`: star, quick rows, collapsible section, hint.
- `src/components/site/DisplayMenu.test.tsx`: controls, saving, reset, Escape and focus return, 44px targets.
- `src/components/site/SiteHeader.test.tsx`: Display button placement.
- `src/styles.contrast.test.ts`: high contrast light and dark reach 7:1 for text and 3:1 for borders and focus.

## How to verify
1. Open the home page. Press the Display button in the header. The panel opens, every row is at least 44px tall.
2. Pick Dark, reload. The page is dark from the first paint.
3. Pick A++. Interface text grows. Open `/create`, book pages stay the same size.
4. Turn on High contrast in light and dark. Text is clearly darker or lighter, borders visible.
5. Press Tab to the button, Space opens, arrow keys move in Theme, Escape closes and focus returns to the button.
6. "Reset my workspace" returns everything to the defaults.
7. Check at 390 px wide: button visible next to Cart, panel fits.

## Print and performance notes
No effect on print. Head script is under 800 bytes. Readable font uses self-hosted Atkinson Hyperlegible and Lexend, loaded only when the switch is on.

8. In the editor: pin a layout and a clip art, reload, both rows are still there. Use items and Recent fills. Collapse Ready layouts or Categories, reload, still collapsed. Close a hint; turn Show hints off in Display and none appear.

## Known limits
- Text size scales rem based text; the few fixed pixel sizes (for example 15px nav links) stay as they are.
- Settings follow the browser, not the person, until S5.
- Pins and recents follow the browser (S5 adds sync). The cover design and theme rows were not checked by eye in the browser.
- Readable font applies to the interface, not to book text.

## Open questions
Atkinson Hyperlegible is first in the readable stack, Lexend second. Owner may prefer the other.

## Changelog
- 2026-11-28: S2 built (pins, recents, collapsible sections, hints, Show hints switch).
- 2026-11-28: S1 built (store, Display menu, head script, high contrast, header and editor placement).
