# Editor studio

## Name and one-line job
Editor studio: the visual book editor where a customer places photos, writes captions and text, picks layouts, clip art, borders and backgrounds, and designs the cover, with every page drawn by one shared renderer.

## Status
shipped. Physical iPad and phone touch hardware has not been tested (only mouse and Chromium touch emulation).

## Owner decision
Not recorded as a dated decision. The editor redesign, photo transformation upgrade and layout library are listed as done in `roadmap.md`. The working rules are in `AGENTS.md` (studio operations in `studio.ts`, shared renderer and layout geometry, no sign-in needed for local editing). The upgrade plan is `docs/editor-upgrade-design.md`.

## Who uses it and where
Every visitor, no sign-in needed to edit. Route `/create` (and `/themes` before a cover is chosen).

## How it works
A book is one `StudioDesign` document: a front cover, a back cover, an ordered list of pages, a palette, caption style, optional page numbers and spine. A page has a layout (a set of percentage rectangles called slots), photos placed in slots, an optional caption and optional free items (text boxes, photo frames, clip art, decorations). Photos keep an optional frame (move, resize, rotate) and a separate crop (focal point and zoom); a finished gesture is one undo step. Cover items live in the cover with percent geometry and array order as stacking. The Photos panel adds files, has Autofill (mixed, big or collage) and an All, Used, Unused filter. Tapping an empty spot opens the in-book photo picker. Layouts are chosen from a library in 12 categories (the roadmap counts 42 layouts). Reorganize shows all pages as spreads with tap-to-move. Preview shows the finished book as a flip book (see flip-book-and-sound). Pages are rendered by the same code the print file uses, so what is seen is what is printed.

## Key files
- `src/routes/create.tsx`: the page; loads and saves drafts, opens the order dialog, handles theme and cover selection.
- `src/components/book/BookStudio.tsx`: the editor itself (rail, panels, canvas, thumbnails, undo).
- `src/lib/book/studio.ts`: document model and every operation on it (pages, cover items, photo frames, autofill, clip art lists, migration of old drafts).
- `src/lib/book/types.ts`: page, slot, crop, frame, caption and layout types.
- `src/lib/book/layouts.ts`: the layout registry and its categories.
- `src/components/book/StudioBook.tsx`: shared cover and page renderer.
- `src/components/book/BookPage.tsx`: page content including caption and text rectangle.
- `src/components/book/PhotoElement.tsx`: photo gesture and rendering code.
- `src/components/book/PhotoFrameControls.tsx`: frame and crop controls.
- `src/lib/book/photo-borders.ts`: frame list. Four purpose-driven presets come first (Gallery mat, about 6 percent mat; Instant print, thicker bottom edge; Minimal line, 1.5 percent line; Soft rounded, radius about 5 percent of the shorter side), then plain borders, then older shapes under a collapsed "More shapes" group. Stored ids (none, thin, thick, polaroid, rounded, circle, arch, diamond, hexagon, heart) are never renamed or removed, so saved books render as before. Presets size their edge in cqmin units on a per-photo container, drawn by an overlay in styles.css, so editor, thumbnails, flip book and print draw them the same and captions never move. Edge colours reuse the paper and ink tokens.
- `src/components/book/PhotoBorderChoices.tsx`: the frame picker grid and dropdown options.
- `src/lib/book/snap.ts`: alignment guides for cover items.
- `src/lib/book/readable-colour.ts`: contrast helpers, safe page background resolution.
- `src/lib/book/page-extras.ts`: page numbers.
- `src/components/book/LayoutLibrary.tsx`: the layout picker.
- `src/components/book/BookPhotoPicker.tsx`: the in-book photo picker.
- `src/components/book/ReorganizePages.tsx`: reorder, copy, delete pages.
- `src/components/book/ClipartPicker.tsx`: clip art search and categories.
- `src/components/book/SpineEditor.tsx`: spine wording and colour.
- `src/components/book/CoachMarks.tsx`: four first-run tips, once per browser.
- `src/components/book/EditorSkeleton.tsx`: the loading skeleton.
- `src/lib/book/editor-panels.ts`: lazy panel loading and the themes overlay rules.
- `src/lib/photos.ts`: photo upload limits and the low resolution helper.
- `docs/editor-performance.md`: measured load times and what was changed.

## Phone editor (under 1024 px)
What already worked at 390 px before this change: the full-screen studio stacks header, tool tabs, book and page strip and scrolls like a page; the tool tabs scroll sideways; one-finger move, resize and rotate of a selected photo; a first tap on an unselected photo only selects it, so the page still scrolls; two fingers on a selected photo already zoomed the crop; a gesture is one undo step; text inputs reach 44 px on touch screens.
What was added: the tool panel is a bottom sheet (about 45 percent of the screen, taller button for about 88 percent, close button, Escape, focus returns to the tab that opened it, closed sheet is inert). The book is drawn to fit above the half sheet and the page scrolls past it. Photo handles and the free item handle keep their small look but have a 44 px touch area that grows outward from the corner; on phones the rotate handle sits inside the photo at the top. A finger left on the photo after a pinch no longer drags it, and a cancelled touch (pointercancel) throws the gesture away instead of saving it. The header buttons and the book toolbar wrap instead of running off the screen at 130 percent text.
Not changed: from 1024 px up the side panel layout is as before.
Still owed: a test on a real phone (pinch with two real fingers, the sheet with a mobile browser address bar, and a photo that sits very near the page edge).

## Quick toolbar, progress line, drag copy and undo (added 30 Nov 2026)
- Quick toolbar: a small bar beside a selected clip art, text box or free photo (cover items, page items, and photos placed freely on a page). Buttons: Delete, Duplicate, Bring forward, Send backward, each with a name for screen readers and a hover tip. Delete goes through the same undo as the Delete key; Duplicate makes an offset copy, selects it and is one undo step. It sits below the item (above when there is no room, just inside the bottom edge as a last resort), stays inside the book area, keeps clear of the corner and turn handles, and on a phone stays above the bottom sheet. Buttons are 36 px on a computer and 44 px on touch or under 1024 px. Hidden in Preview, Book view, Reorganize, crop mode and while the item is being dragged. The tool panel keeps its full controls. Not covered: pictures across the fold, and keyboard Delete on a free page photo (the toolbar button does it). Code: `src/components/book/ItemToolbar.tsx`, `src/lib/book/item-toolbar.ts`, `src/lib/book/free-slot.ts`.
- Progress line: a thin bar and a sentence under the header, for example "Cover and 6 of 20 pages filled". It reads the print checks (empty page, sample picture, missing cover photo) and says only that. A page with only a sample picture does not count as filled; a words-only cover counts as done. It does not say the book is ready to order. It never animates. Code: `src/lib/book/editor-progress.ts`.
- Drag copy: while a photo or clip art is moved, resized or turned, a pale dashed copy stays at the start. Still picture, no animation.
- Undo: the undo list now lives in `src/lib/book/design-history.ts` and is shared with the page. A theme chosen from the Themes panel or a Change look is one undo step (Ctrl+Z, Ctrl+Y, the Undo button), and the Undo button on the message still works and takes that step out of the list. Opening another book clears the list.

## Data and API
Drafts live in the browser (see drafts-and-storage). Signed in, "Add to cart" saves the design to Supabase tables `projects` and `project_images` and private photo files (see order-choice-and-order-dialog). No routes of its own. Clip art is drawn from SVG components (`*Clipart.tsx` files) and `public/clipart/openclipart/`.

## Design rules that apply
`docs/design-language.md` section 5 (editor panels, 44 px targets, handles with 44 px hit area), section 6 (clip art style: two tone, uniform line), section 7 (accessibility and touch). Section 9 says not to change the book renderer, layout registry, cover styles or print sheets, because saved drafts and printed output depend on them.

## Tests
- `src/lib/book/studio.test.ts`: model operations.
- `src/lib/book/layouts.test.ts`: layout registry.
- `src/lib/book/cover-items.test.ts`: free cover items.
- `src/lib/book/cover-journey.test.ts`: cover choice flow.
- `src/lib/book/photo-transforms.test.ts`: frame and crop.
- `src/components/book/PhotoElement.test.tsx`: one finger move, two finger pinch, cancel, handles.
- `src/components/book/editor-quick-tools.test.tsx`, `src/lib/book/item-toolbar.test.ts`, `src/lib/book/free-slot.test.ts`, `src/lib/book/editor-progress.test.ts`, `src/lib/book/design-history.test.ts`: quick toolbar, progress line and shared undo.
- `src/components/book/phone-sheet-studio.test.tsx` and `src/lib/book/phone-sheet.test.ts`: the phone tool sheet.
- `src/lib/book/photo-insertion.test.ts`: placing photos into slots.
- `src/lib/book/photo-borders.test.ts`, `src/lib/book/photo-frames.test.ts`, `src/components/book/photo-frames.test.tsx`: frames, older-id CSS fingerprints, migration, picker order.
- `src/lib/book/autofill-modes.test.ts`: autofill styles.
- `src/lib/book/page-navigation.test.ts`: page selection by stable id.
- `src/lib/book/readable-colour.test.ts`: contrast and safe colours.
- `src/lib/book/clipart-search.test.ts`, `src/lib/book/theme-clipart.test.ts`, `src/lib/book/more-clipart.test.ts`: clip art lists and search.
- `src/lib/book/editor-panels.test.ts`: lazy panels.
- `src/lib/book/visual-build.test.ts`: generated visual data.
- `src/components/book/book-studio-shell.test.tsx`: editor shell.
- `src/components/book/page-text-box.test.tsx`: text boxes.
- `src/components/book/coach-marks.test.tsx`: first-run tips.
- `src/components/book/art-clipart-render.test.tsx`, `src/components/book/baby-clipart.test.tsx`, `src/components/book/theme-clipart-render.test.tsx`: clip art rendering (more per theme in the same folder).

## How to verify
1. Open `/themes`, pick a theme and a cover design, and continue to `/create`. Must be visible: the editor with a rail of tools, the cover on the canvas and page thumbnails.
2. Add three photos from the Photos panel and press Autofill. Must be visible: photos placed in the empty spots, "Used" count rising.
3. Tap a placed photo, drag a handle to resize, then press Undo. Must be visible: the photo returns in one step.
4. Open Layouts, change one page. Must be visible: the page re-flows and its photos stay.
5. Reload the page. Must be visible: the same book, photos and selected page.
6. Check the console for errors and repeat at phone width. Browser audit recipes: tools/ui-audit/RECIPES.md when that file exists.

## Print and performance notes
The editor, order dialog and theme gallery are separate downloads; panels warm up when the browser is idle; the clip art grid draws 30 pictures at a time. Dev server load of 1 to 3 seconds is the unminified module count; production editor-ready measured 0.27 to 0.87 seconds (`docs/editor-performance.md`). Sample pictures are never printed or uploaded.

## Known limits
- Pages are single squares; a picture across the fold (a spread document) is not built.
- Only square books can be ordered from the editor.
- No text flow between frames, no columns, no hyphenation, one font set for captions (serif, sans, script, playful).
- Not tested on a physical iPad or phone.
- Dark mode in the editor was not checked (`docs/editor-performance.md`).
- No warning for low resolution photos in the editor.

## Open questions
- See the planned publication folders for what the owner wants added next.

## Changelog
- 2026-11-28: folder written from the code and docs as they stand.
- 2026-11-30: quick toolbar, progress line, drag copy and one undo list for Themes and Change look. Checked in the browser by script (positions, undo, 390 px frame, dark colours); screenshots would not capture on the low memory PC, so the look was not judged by eye.
