---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/lib/prefs/apply.test.ts
updated: 2026-11-30
generated: true
---

# apply.test.ts

- File: `src/lib/prefs/apply.test.ts`
- Test cases: 13

## Subject

- [[Lib prefs apply]]

## What it checks

- prefsToAttrs
- defaults are light, 100 percent, normal
- follows the device when the theme is system
- maps every option to an attribute
- leaves the print file page alone (always white, no scaling)
- knows which paths are themed
- applyToRoot
- sets and removes attributes and the dark class
- PREFS_INIT_SCRIPT (runs before first paint)
- is small and guarded
- does nothing harmful with empty storage
- matches prefsToAttrs for saved prefs
- follows the device for system
- falls back to the old nmb-theme key
- ...and 2 more

Back to [[Tests map]].
