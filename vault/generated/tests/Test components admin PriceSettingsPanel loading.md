---
type: test
area: tests
status: generated
tags: [area/tests, test]
path: src/components/admin/PriceSettingsPanel.loading.test.tsx
updated: 2026-11-29
generated: true
---

# PriceSettingsPanel.loading.test.tsx

- File: `src/components/admin/PriceSettingsPanel.loading.test.tsx`
- Test cases: 6

## Subject

- [[Lib admin unsaved-guard]]
- [[Lib pricing pricing-model]]
- [[Component admin PriceSettingsPanel]]
- [[Lib pricing price-store]]

## What it checks

- PriceSettingsPanel on a direct load
- shows a loading state, no editable boxes, a disabled Save, and is not dirty while the saved prices load
- when the load finishes the form shows the saved price and is not dirty
- a failed load shows a retry message, no Save button, and no form
- newer saved prices arriving after the form opened replace untouched boxes, and are not shown as unsaved
- does not overwrite boxes the admin has already typed in when newer prices arrive
- Clear all prices asks the store for the explicit allowEmpty write

Back to [[Tests map]].
