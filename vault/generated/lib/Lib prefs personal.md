---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/prefs]
path: src/lib/prefs/personal.ts
updated: 2026-11-29
generated: true
---

# personal.ts

- File: `src/lib/prefs/personal.ts`
- Folder: [[Lib folder prefs]]
- Size: 78 lines

**Purpose.** Pure helpers for pins, recents, collapsed sections and hints (slice S2).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `RECENTS_SHOWN` | const |  |
| `RECENTS_STORED` | const |  |
| `PINS_MAX` | const |  |
| `pushRecent` | function | Puts an item at the front, removes any older copy, keeps at most RECENTS_STORED. |
| `recentsShown` | function | What the Recent row shows: the newest RECENTS_SHOWN, optionally only items that still exist. |
| `togglePin` | function | Pins or unpins. |
| `isPinned` | const |  |
| `recordsWithRecent` | function | The whole map with one kind's recents updated. |
| `recordsWithPinToggled` | function |  |
| `listFor` | const |  |
| `isCollapsed` | function | Sections are open unless the person closed them. |
| `withCollapsed` | function | Stores only the closed ones: opening a section removes its entry, which keeps the file small. |
| `isHintVisible` | function | A hint shows unless hints are off globally or this one was dismissed. |
| `dismissHint` | function |  |

## Imports

### Components
- none

### Lib modules
- none

## Imported by

### Routes
- none

### Other modules
- [[Component book BookStudio]]
- [[Component book ClipartPicker]]
- [[Component book DesignGallery]]
- [[Component book LayoutLibrary]]
- [[Component book TaskOutline]]
- [[Lib prefs personal-hooks]]

## Tests

- [[Test lib prefs personal]]

Back to [[Lib index]].
