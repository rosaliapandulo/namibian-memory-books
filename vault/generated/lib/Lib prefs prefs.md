---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/prefs]
path: src/lib/prefs/prefs.ts
updated: 2026-11-28
generated: true
---

# prefs.ts

- File: `src/lib/prefs/prefs.ts`
- Folder: [[Lib folder prefs]]
- Size: 203 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `PREFS_KEY` | const |  |
| `LEGACY_THEME_KEY` | const | The key the site used before this store existed. |
| `MAX_PREFS_BYTES` | const |  |
| `ThemePref` | type |  |
| `TextScale` | type |  |
| `ContrastPref` | type |  |
| `MotionPref` | type |  |
| `Prefs` | interface |  |
| `DEFAULT_PREFS` | const |  |
| `parsePrefs` | function | Turns anything (damaged, old, newer, hand-edited) into a valid Prefs. |
| `serialisePrefs` | function | JSON for storage, trimmed (recents first, then pins and the rest) so it never passes 4 KB. |
| `getPrefs` | function |  |
| `getServerPrefs` | function | Server and first-hydration snapshot: always the defaults, so markup matches. |
| `setPrefs` | function |  |
| `resetPrefs` | function | "Reset my workspace": removes only our own keys. |
| `subscribePrefs` | function |  |
| `usePrefs` | function |  |
| `__resetPrefsCacheForTests` | function |  |

## Imports

### Components
- none

### Lib modules
- none

Packages: `react`

## Imported by

### Routes
- none

### Other modules
- [[Component book BookStudio]]
- [[Component book TaskOutline]]
- [[Component site DisplayMenu]]
- [[Component site ThemeToggle]]
- [[Lib prefs PrefsApplier]]
- [[Lib prefs apply]]
- [[Lib prefs personal-hooks]]

## Tests

- [[Test components book personal-ui]]
- [[Test components book rail-and-outline]]
- [[Test lib prefs prefs]]

Back to [[Lib index]].
