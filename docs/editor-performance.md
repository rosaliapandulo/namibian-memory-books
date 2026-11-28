# Editor performance (/create)

Date: 2026-11-28. Measured in my own Chrome tab (viewport 322 px wide, so the phone layout), dev server on :8080 and one production build served by `vite preview`. Times are from page start to the first `.studio-workspace` element, taken with a hidden same-origin iframe, so they are warm-cache numbers.

## Where the 16 seconds come from

| What | Dev server | Production build |
| --- | --- | --- |
| Script files loaded for /create | 221 to 230 modules | 37 files |
| Script size | 13 to 16 MB decoded, unminified (lucide-react 3.9 MB, supabase-js 2.4 MB, react-dom 2.8 MB, other routes such as cart) | 903 KB, not compressed locally |
| Editor on screen, warm | 1.3 to 2.8 s | 0.27 to 0.87 s |
| Reading a saved draft of 60 photos (147 MB) from IndexedDB | 27 ms | not measured separately (same code) |
| Photos in the draft | 62 images, no visible slowdown | |

Findings:
1. The 16 s is dev only. It is the cold dev server: Vite transforms and serves about 230 modules one by one, including a 3.9 MB icon barrel and every route file. I saw the same effect after editing files (the editor took longer than 3.5 s once on reload). Customers never get this.
2. The real costs are small. Production /create is the shared 445 KB app chunk, `create` 125 KB, `StudioBook` 187 KB and `studio` 52 KB (before this change, uncompressed). Draft restore is fast because blobs are stored once and read in one call. Clip art is the biggest real item: the library has about 276 pictures in "All", and the panel drew every one of the chosen category at once.
3. I could not reproduce 16 s with a warm server, so I did not claim a production gain I cannot show. A second production build (after) was not taken because only one build was allowed.

Not changed on purpose: the clip art artwork files are imported by the page renderer through `NamibiaClipart.tsx`, which I was told not to touch, so they stay in the editor chunk. The dev-only cost could be cut by listing dependencies in Vite `optimizeDeps.include` and by importing lucide icons from their own files, but that is config, not editor code; not done.

## What changed (real, helps production)

- The editor, order dialog and theme gallery are separate downloads (`React.lazy` through `createPanelLoader`). The editor starts downloading while the draft is read from IndexedDB; the other two load when the browser is idle.
- Inside the editor, layouts library, reorganize pages, photo picker, phone upload, first-run tips and clip art picker are lazy. They are warmed up with `requestIdleCallback` after first paint and show a panel skeleton if opened first.
- Clip art grid draws 30 pictures first and 30 more each time the end of the list scrolls into view (about 32 SVGs in the panel instead of all of the category; "All" starts at 30 of 276).
- Photo thumbnails in the editor panels and the photo picker have width, height, `loading="lazy"` and `decoding="async"`.
- A designed "Opening your book" skeleton (same layout as the studio) shows on first paint instead of the plain "Loading your draft" line.

## Before and after (dev server, warm, 4 runs each)

| | Before | After |
| --- | --- | --- |
| First thing visible | plain text line at about 150 ms | designed skeleton at 250 to 310 ms (measured when the text appears; the skeleton is the first paint of the route) |
| Editor ready | 1.3, 2.8, 2.4 s | 1.4, 1.5, 2.4, 2.0 s |
| Clip art SVGs in panel | whole category | 30 at a time |

Dev editor-ready time is about the same because the dev server cost is module count and size of dependencies, which lazy panels do not change much (the lazy modules still load a second later at idle). Production editor-ready was 0.27 to 0.87 s before the change.

## Other fixes in this pass

- New text boxes pick a colour that contrasts with the cover or page they are added to (`src/lib/book/readable-colour.ts`, tests in `readable-colour.test.ts`). Checked in the browser: ivory text on the Charcoal Gallery cover, ink on Quiet Ivory.
- Themes opens as a panel over the editor (`role="dialog"`, "Back to editor" button and Escape). The URL stays `/create`, the editor stays mounted, so the page, tool and undo history are unchanged. Reload no longer lands on the gallery because the step is no longer set to "designs" from the editor. Before a cover is chosen the gallery is still a full page.

## Review log

- Pass 1: opened every rail tool (Product, Photos, Text, Background, Borders, Clipart, Layouts on a page), Reorganize, Preview, Order dialog, Themes open and close with Escape and with the button on page 3: all worked, no console errors. Finding: Photos panel drew 60 full images and 123 icons at once. Fix: lazy and sized thumbnails.
- Pass 2: re-ran `tsc --noEmit` (clean), the focused book tests (45 files, 419 tests) and the full suite (83 files, 691 tests), all passing. Re-checked the skeleton, clip art scrolling (30, then 180, 270, 276) and preview after reload.
- Not verified: a true desktop-width layout (the browser window stayed phone sized), dark mode in the editor, the production build after the change.
