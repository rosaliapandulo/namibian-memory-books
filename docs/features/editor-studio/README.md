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
- `src/lib/book/photo-borders.ts`: border and shape list.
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
- `src/lib/book/photo-insertion.test.ts`: placing photos into slots.
- `src/lib/book/photo-borders.test.ts`: borders.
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
