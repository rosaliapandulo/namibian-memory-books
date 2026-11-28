---
type: lib
area: lib
status: generated
tags: [area/lib, lib, folder/prefs]
path: src/lib/prefs/apply.ts
updated: 2026-11-28
generated: true
---

# apply.ts

- File: `src/lib/prefs/apply.ts`
- Folder: [[Lib folder prefs]]
- Size: 55 lines

**Purpose.** No file comment yet (see the exports below).

## Exports

| Name | Kind | Purpose |
| --- | --- | --- |
| `isThemedPath` | const | The print file page must stay white at full size, so no preference touches it. |
| `ROOT_ATTRS` | const |  |
| `RootAttr` | type |  |
| `RootState` | interface |  |
| `prefsToAttrs` | function | Pure: turns preferences into what the html element should carry. |
| `applyToRoot` | function |  |
| `PREFS_INIT_SCRIPT` | const | Inline script that runs in the head before first paint, so a saved choice never flashes. |

## Imports

### Components
- none

### Lib modules
- [[Lib prefs prefs]]

## Imported by

### Routes
- none

### Other modules
- [[Component site ThemeToggle]]
- [[Lib prefs PrefsApplier]]

## Tests

- [[Test lib prefs apply]]

Back to [[Lib index]].
