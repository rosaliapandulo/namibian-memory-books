---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/book]
path: src/lib/book/studio.ts
updated: 2026-11-29
generated: true
---

# studio.ts

- File: `src/lib/book/studio.ts`
- Folder: [[Lib folder book]]
- Size: 774 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `defaultCaptionStyle` | const | Fallback when a page has no caption styling yet (older drafts). |
| `STUDIO_COLOURS` | const |  |
| `StudioColour` | type |  |
| `StudioPalette` | type | Colours from a chosen design template; covers use them when colour/textColour is "template". |
| `STUDIO_COVER_STYLES` | const |  |
| `StudioCoverStyle` | type |  |
| `StudioCover` | type |  |
| `selectStudioCoverStyle` | function | Cover-only selection: never changes customer content, colour, or interior typography. |
| `PageNumberSettings` | type | Book-level page numbers, drawn by the page renderer. |
| `StudioDesign` | type |  |
| `studioCrop` | const |  |
| `studioPageIndex` | function | Keep selection attached to content after reorder; fall back safely after deletion. |
| `newStudioPage` | const |  |
| `migrateStudio` | function | Old 1/2/3-photo drafts keep their exact photo grouping and title. |
| `changeStudioLayout` | function | Reducing capacity creates overflow pages instead of discarding photographs. |
| `placeStudioPhoto` | function | Move a photo to a slot; swap with its previous slot when occupied. |
| `removeStudioPhoto` | function |  |
| `NAMIBIA_CLIPART` | const | Namibian clip art, one per destination: Sossusvlei, Deadvlei, Etosha, Fish River, Skeleton Coast, Swakopmund, Spitzkoppe, Kolmanskop, Damaraland, Zambezi. |
| `NamibiaClipartId` | type |  |
| `THEME_CLIPART` | const | Clip art for the book themes (baby, birthday, wedding, graduation, family, travel, friends, memorial, memories). |
| `ThemeClipartId` | type |  |
| `WEDDING_CLIPART` | const | More wedding and engagement pieces (two-tone). |
| `WeddingClipartId` | type |  |
| `BABY_CLIPART` | const | More baby and newborn pieces (two-tone). |
| `BabyClipartId` | type |  |
| `BIRTHDAY_CLIPART` | const | More birthday and party pieces (two-tone). |
| `BirthdayClipartId` | type |  |
| `GRADUATION_CLIPART` | const | More graduation and achievement pieces (two-tone). |
| `GraduationClipartId` | type |  |
| `FAMILY_CLIPART` | const | More family and home pieces (two-tone). |
| `FamilyClipartId` | type |  |
| `TRAVEL_CLIPART` | const | More travel and holiday pieces (two-tone). |
| `TravelClipartId` | type |  |
| `FRIENDS_CLIPART` | const | More friends and fun pieces (two-tone). |
| `FriendsClipartId` | type |  |
| `MEMORIAL_CLIPART` | const | More memorial and remembrance pieces (two-tone, gentle, not tied to one faith). |
| `MemorialClipartId` | type |  |
| `MEMORIES_CLIPART` | const | More keepsake and scrapbook pieces for general memory books (two-tone). |
| `MemoriesClipartId` | type |  |
| `STYLE_CLIPART` | const | Extra styles for every book theme, added beside the two-tone pieces: colour cartoon stickers (st-), watercolour (wc-) and clean line art (line-). |
| `StyleClipartId` | type |  |
| `MORE_CLIPART` | const | Namibian life and culture (food, landmarks, crafts, more wildlife and plants) and seasonal pieces. |
| `MoreClipartId` | type |  |
| `ART_CLIPART` | const | Full-colour watercolour landscapes (one per destination, fixed colours) and line art (drawn in the item colour). |
| `ArtClipartId` | type |  |
| `FRAME_CLIPART` | const | Hollow decorative frames: place one over a photo and the photo shows through the middle. |
| `FrameClipartId` | type |  |
| `PLANT_CLIPART` | const | Namibian plants, each a separate piece on a clear background: colour stickers (st-), watercolours (wc-plant-) and line art (line-, item colour). |
| `PlantClipartId` | type |  |
| `CLIPART_LIBRARY` | const | Every piece of clip art, Namibian places and wildlife first, then the book-theme packs, then culture and seasons. |
| `ClipartId` | type |  |
| `isNamibiaClipart` | const |  |
| `COVER_DECORATIONS` | const |  |
| `CLIPART_CATEGORIES` | const |  |
| `ClipartCategory` | type |  |
| `THEME_CLIPART_CATEGORY` | const | Which clip art category a book theme opens on in the picker (the customer can still pick All). |
| `clipartCategoryForTheme` | const |  |
| `searchClipart` | function | Filters the clip art library by category and a search phrase (every word must match a name or tag). |
| `CoverDecoration` | type |  |
| `COVER_PATTERNS` | const |  |

...and 27 more.

## Imports

### Components
- none

### Lib modules
- [[Lib book local-draft]]
- [[Lib book layouts]]
- [[Lib book sample-images]]
- [[Lib book photo-borders]]
- [[Lib book types]]
- [[Lib typography styles]]
- [[Lib book bubble-geometry]]
- [[Lib book kids-clipart]]
- [[Lib typography hyphenate]]
- [[Lib book trims]]
- [[Lib narration types]]

## Imported by

### Routes
- [[Route create]]
- [[Route print]]
- [[Route sample-book]]

### Other modules
- [[Component book ArrangePanel]]
- [[Component book ArtClipart]]
- [[Component book BabyClipart]]
- [[Component book BirthdayClipart]]
- [[Component book BookStudio]]
- [[Component book BookTextBlock]]
- [[Component book ClipartPicker]]
- [[Component book DesignGallery]]
- [[Component book FamilyClipart]]
- [[Component book FlipBook]]
- [[Component book FlowedFrame]]
- [[Component book FrameClipart]]
- [[Component book FriendsClipart]]
- [[Component book GraduationClipart]]
- [[Component book KidsSection]]
- [[Component book MagazineSection]]
- [[Component book MemorialClipart]]
- [[Component book MemoriesClipart]]
- [[Component book MoreClipart]]
- [[Component book NamibiaClipart]]
- [[Component book NarrationSection]]
- [[Component book OrderBookDialog]]
- [[Component book PhotoElement]]
- [[Component book PhotoFrameControls]]
- [[Component book PhotoQualityBadge]]
- [[Component book PlantClipart]]
- [[Component book PrintFilesPanel]]
- [[Component book PrintSheets]]
- [[Component book ReadToMe]]
- [[Component book ReorganizePages]]
- [[Component book SpineEditor]]
- [[Component book SpreadEditor]]
- [[Component book StudioBook]]
- [[Component book StyleLineArt]]
- [[Component book StyleStickers]]
- [[Component book StyleWatercolours]]
- [[Component book ThemeClipart]]
- [[Component book TravelClipart]]
- [[Component book WeddingClipart]]
- [[Component book WildlifeStickers]]
- ...and 36 more

## Tests

- [[Test components book art-clipart-render]]
- [[Test components book baby-clipart]]
- [[Test components book birthday-clipart]]
- [[Test components book book-studio-shell]]
- [[Test components book clipart-accent]]
- [[Test components book family-clipart]]
- [[Test components book flip-book-narration]]
- [[Test components book flip-book]]
- [[Test components book frame-clipart]]
- [[Test components book friends-clipart]]
- [[Test components book graduation-clipart]]
- [[Test components book kids-clipart]]
- [[Test components book kids-text-render]]
- [[Test components book memorial-clipart]]
- [[Test components book memories-clipart]]
- [[Test components book more-clipart-render]]
- [[Test components book narration-ui]]
- [[Test components book page-text-box]]
- [[Test components book photo-quality-badge]]
- [[Test components book preflight-block]]
- ...and 28 more

Back to [[Lib index]].
