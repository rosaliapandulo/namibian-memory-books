---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/book/
updated: 2026-11-30
generated: true
---

# Lib folder: book

Book studio model (StudioDesign), layouts, templates, renderer helpers, drafts, print spec.

- Folder: `src/lib/book/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib book auto-arrange]] | Arrange (roadmap A3): the Autofill that picks layouts. | 1 | 2 |
| [[Lib book auto-layout]] | Auto layout (roadmap A3): pure and deterministic. | 1 | 1 |
| [[Lib book bubble-geometry]] | Speech and thought bubbles, drawn in code. | 5 | 1 |
| [[Lib book cloud-save]] | Saves the browser draft to the signed-in customer's account so it can be ordered: one `projects` row (design JSON) plus `project_images` rows and private files in the `photos` bucket. | 6 | 1 |
| [[Lib book creation-draft]] | Exports CreationPhoto, CreationDraft, prepareCreationDraft | 5 | 1 |
| [[Lib book design-history]] | The undo and redo lists of the editor. | 2 | 2 |
| [[Lib book design-templates]] | Exports DESIGN_CATEGORIES, DesignCategory, CoverArt, DesignTemplate, ... | 11 | 10 |
| [[Lib book editor-panels]] | Loading state and navigation rules for the editor's heavy panels. | 2 | 1 |
| [[Lib book editor-progress]] | Exports EditorProgress, editorProgress | 1 | 1 |
| [[Lib book editor-shortcuts]] | Keyboard shortcuts for the book editor. | 1 | 1 |
| [[Lib book flip-pages]] | Exports FlipSheet, flipSheets, visibleSheetIndexes, flipLabel, ... | 1 | 1 |
| [[Lib book fonts]] | Registry of the self-hosted fonts (files in public/fonts, rules in src/styles.css). | 2 | 1 |
| [[Lib book free-slot]] | Exports removeFreeSlot, duplicateFreeSlot, shiftFreeSlotLayer | 1 | 1 |
| [[Lib book item-toolbar]] | Where the quick toolbar of a selected free item (clip art, text, free photo) goes. | 1 | 1 |
| [[Lib book justified-layout d]] |  | 0 | 0 |
| [[Lib book kids-clipart]] | Kids clip art: 24 simple, friendly pieces for children's books, drawn in code on a 100 x 100 canvas. | 2 | 1 |
| [[Lib book layout-fit]] | Exports MIN_SLOT_MM, MAX_SLOT_RATIO, layoutFitProblems, layoutsForTrim | 1 | 0 |
| [[Lib book layouts]] | Exports LAYOUT_CATEGORIES, LayoutCategory, LAYOUTS, getLayoutCategories, ... | 12 | 1 |
| [[Lib book local-draft]] | Exports PageLayout, StoredPhoto, StoredDraft, buildPages, ... | 12 | 2 |
| [[Lib book look-kit]] | Exports KIT_TEXTURES, KitTexture, KitRole, KitArt, ... | 5 | 2 |
| [[Lib book page-extras]] | Exports resolvePageBackground, pageNumberFor | 4 | 1 |
| [[Lib book page-flip-loader]] | Loads the page-turn engine (StPageFlip 2.0.7, MIT, see public/vendor/page-flip.LICENSE.txt) the first time a flip book is shown. | 1 | 2 |
| [[Lib book page-sound]] | Plays a recorded page-turn clip for the flip book. | 1 | 1 |
| [[Lib book phone-sheet]] | Exports PHONE_QUERY, SheetState, sheetAfterToolTap, toggleSheetSize, ... | 1 | 1 |
| [[Lib book photo-borders]] | Photo frames. | 4 | 3 |
| [[Lib book placeholder-words]] | Exports PLACEHOLDER_WORDS, isSampleOnlyText, placeholderCaption, placeholderForItem | 1 | 1 |
| [[Lib book preflight]] | Exports PreflightLocation, PreflightItem, PreflightResult, runPreflight | 2 | 2 |
| [[Lib book print-spec]] | Exports PRINT_SPEC_CONFIRMED, BLEED_OPTIONS_MM, DEFAULT_BLEED_MM, isPrintSize, ... | 6 | 3 |
| [[Lib book progress-steps]] | Exports orderProgressLine, printProgressLine | 2 | 1 |
| [[Lib book readable-colour]] | Exports STUDIO_COLOUR_VALUES, STUDIO_PAPER, STUDIO_DARK, parseColour, ... | 6 | 1 |
| [[Lib book sample-book-more]] | Exports SKELETON_BASE, buildCoastMagazine, CHARCOAL_BASE, buildGalleryPortraits | 1 | 0 |
| [[Lib book sample-book-new]] | Exports STORY_BASE, buildStoryBook, COOKBOOK_BASE, buildCookbook, ... | 1 | 0 |
| [[Lib book sample-book-registry]] | Exports SampleBookId, SAMPLE_BOOK_IDS, buildSampleBook | 1 | 4 |
| [[Lib book sample-book]] | Exports SAMPLE_PICTURES, SamplePictureName, SAMPLE_CREDIT, samplePictureImages, ... | 3 | 2 |
| [[Lib book sample-images]] | Exports isSampleImageId, replaceStudioPhoto, replaceSamplesInOrder, stripSampleImages, ... | 6 | 3 |
| [[Lib book sample-photo-files]] | Pictures shipped with the site, offered to a customer who wants to see how a cover looks before choosing their own photo. | 1 | 1 |
| [[Lib book sample-photos]] | The sample pictures that template previews use, and which six each template shows (the first is the cover). | 2 | 1 |
| [[Lib book simple-mode]] | Rail tools for the full-screen editor, the Simple mode grouping, and what is remembered per browser. | 1 | 3 |
| [[Lib book snap]] | Exports SNAP_DISTANCE, Guide, snapCoverItem | 1 | 0 |
| [[Lib book spread]] | Exports SpreadSide, SpreadData, SpreadHalf, SPREAD_WIDTH, ... | 8 | 3 |
| [[Lib book storage-quota]] | Storage-full handling for the IndexedDB drafts and photos (browser-storage rules: handle QuotaExceededError, ask for persistent storage). | 3 | 2 |
| [[Lib book studio-shell]] | Rules for the full-screen editor shell. | 2 | 1 |
| [[Lib book studio]] | Exports defaultCaptionStyle, STUDIO_COLOURS, StudioColour, StudioPalette, ... | 82 | 54 |
| [[Lib book task-outlines]] | Plain-language outlines for the heavy tasks (slice S4 of workstation personalisation). | 1 | 2 |
| [[Lib book template-aliases]] | Old template ids that still work. | 2 | 1 |
| [[Lib book template-data]] | Exports TemplateSlot, TemplatePage, TemplateImage, StudioTemplateData, ... | 10 | 4 |
| [[Lib book templates-data childrens-story-book]] | Exports CHILDRENS_STORY_BOOK | 1 | 0 |
| [[Lib book templates-data family-cookbook]] | Exports FAMILY_COOKBOOK | 1 | 0 |
| [[Lib book templates-data namibia-sample-magazine]] | Exports NAMIBIA_SAMPLE_MAGAZINE | 1 | 0 |
| [[Lib book templates-data portrait-gallery]] | Exports PORTRAIT_GALLERY | 1 | 0 |
| [[Lib book templates-data school-yearbook]] | Exports SCHOOL_YEARBOOK | 1 | 0 |
| [[Lib book templates-data travel-magazine]] | Exports TRAVEL_MAGAZINE | 1 | 0 |
| [[Lib book text-panel]] | Exports TextPanel, PANEL_PAD_CQW, PANEL_OPACITY, PANEL_RADIUS, ... | 6 | 1 |
| [[Lib book themes]] | Exports BookTheme, BOOK_THEMES, getThemeTemplates, themeForTemplate, ... | 3 | 4 |
| [[Lib book trims]] | Trims: the finished page shapes a book can have, and the page counts each kind of book can have. | 37 | 5 |
| [[Lib book types]] | Versioned photo-book design document stored in projects.design (jsonb). | 37 | 4 |

## Tests in this folder

- [[Test lib book auto-arrange]]
- [[Test lib book auto-layout]]
- [[Test lib book autofill-modes]]
- [[Test lib book bubble-geometry]]
- [[Test lib book clipart-search]]
- [[Test lib book cloud-save]]
- [[Test lib book cover-items]]
- [[Test lib book cover-journey]]
- [[Test lib book creation-draft]]
- [[Test lib book design-history]]
- [[Test lib book design-templates]]
- [[Test lib book editor-panels]]
- [[Test lib book editor-progress]]
- [[Test lib book editor-shortcuts]]
- [[Test lib book flip-pages]]
- [[Test lib book fonts]]
- [[Test lib book free-slot]]
- [[Test lib book item-toolbar]]
- [[Test lib book layouts]]
- [[Test lib book local-draft]]
- [[Test lib book look-kit]]
- [[Test lib book more-clipart]]
- [[Test lib book page-navigation]]
- [[Test lib book page-sound]]
- [[Test lib book phone-sheet]]
- [[Test lib book photo-borders]]
- [[Test lib book photo-frames]]
- [[Test lib book photo-insertion]]
- [[Test lib book photo-transforms]]
- [[Test lib book placeholder-words]]
- [[Test lib book preflight]]
- [[Test lib book print-spec]]
- [[Test lib book progress-steps]]
- [[Test lib book readable-colour]]
- [[Test lib book sample-book-gaps]]
- [[Test lib book sample-photo-files]]
- [[Test lib book sample-templates]]
- [[Test lib book simple-mode]]
- [[Test lib book spread]]
- [[Test lib book storage-quota]]
- [[Test lib book studio-shell]]
- [[Test lib book studio]]
- [[Test lib book task-outlines]]
- [[Test lib book template-lineup]]
- [[Test lib book templates-data sample-templates]]
- [[Test lib book text-panel]]
- [[Test lib book theme-clipart]]
- [[Test lib book themes]]
- [[Test lib book trim-migration]]
- [[Test lib book trim-pages]]
- [[Test lib book trims]]
- [[Test lib book visual-build]]

Back to [[Lib index]].
