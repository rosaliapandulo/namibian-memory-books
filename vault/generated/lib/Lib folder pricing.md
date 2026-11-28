---
type: lib-folder
area: lib
status: generated
tags: [area/lib, folder]
path: src/lib/pricing/
updated: 2026-11-28
generated: true
---

# Lib folder: pricing

Pure pricing logic, price store and the browser adapter to the shop server.

- Folder: `src/lib/pricing/`

| Module | Purpose | Used by | Tests |
| --- | --- | --- | --- |
| [[Lib pricing price-display]] | Turns price settings into the text the shop shows. | 16 | 2 |
| [[Lib pricing price-store]] | Exports SETTINGS_VERSION, WriteOptions, LoadStatus, SettingsAdapter, ... | 17 | 3 |
| [[Lib pricing pricing-model]] | Admin-managed pricing: sizes, covers, delivery, bulk tiers, coupons and gift cards. | 11 | 3 |
| [[Lib pricing server-price-adapter]] | Puts the shared server in front of a local settings adapter. | 1 | 1 |

## Tests in this folder

- [[Test lib pricing price-display]]
- [[Test lib pricing price-store]]
- [[Test lib pricing pricing-model]]
- [[Test lib pricing pricing-trims]]
- [[Test lib pricing server-price-adapter]]

Back to [[Lib index]].
