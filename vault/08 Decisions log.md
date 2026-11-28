---
type: hub
area: docs
status: hand-written
tags: [area/docs, hub, decisions]
path: docs/
updated: 2026-11-28
---

# 08 Decisions log

Back to [[00 Home]]. Decisions made by the owner during this project. Dates are the day the decision was recorded in the docs or the session; "Nov 2026" means the month is known and the day was not written down. Add new rows at the bottom, with a date and what was approved.

| Date | Decision | Why it matters | Where |
| --- | --- | --- | --- |
| Nov 2026 | Printing is outsourced to a printer in Namibia; print values stay "assumed" until the printer confirms | Sizes, bleed and spine are one-place changes | [[Lib book print-spec]], [[06 Print and PDF]] |
| Nov 2026 | Payment starts as manual EFT, verified by an admin; a gateway comes later | No payment processing is pretended | [[Lib payments methods]] |
| Nov 2026 | The look is "Dune Paper" (refined editorial), not "Sundowner" | One accent, photography leads, two font files | [[05 Design system]], [[Doc design-proposal]] |
| Nov 2026 | Fonts approved: self-hosted Cormorant Garamond and Jost, with script and handwriting faces loaded only in the editor | Font budget and licences settled | [[05 Design system]], [[Lib book fonts]] |
| Nov 2026 | Lovable has no credits, so new backends are our own: the dev server file store and Cloudflare (D1, optionally R2) | Own-server adapter pattern, nothing needed from Lovable | [[01 Architecture]], [[Doc cloudflare-d1]] |
| Nov 2026 | Live hosting will be Cloudflare; shared data (prices, coupons, gift cards) lives in D1 behind server functions, drafts and photos stay on the device | Two stores, matched to what each holds | [[Doc ideas shared-data-and-local-first-drafts]], [[Doc shop-server]] |
| 28 Nov 2026 | Free tools only (no paid Cloudflare plan, no paid services) | Limits such as per-instance rate limits are accepted | [[Doc ideas publication-capabilities]] |
| 28 Nov 2026 | Publication order: 1 photo book and magazine, 2 children's book, 3 text book, 4 print-ready PDF last | Print rules are enforced as tests before the PDF exists | [[06 Print and PDF]], [[Doc ideas publication-capabilities]] |
| 28 Nov 2026 | Customers make the books in the editor, plus an optional paid "we finish it for you" service, priced by the admin like any other product | Covers hard cases without rebuilding a design suite | [[Doc ideas publication-capabilities]] |
| Nov 2026 | Pre-flight: warn about problems such as low-resolution photos, but still allow the order | Customer stays in control | [[06 Print and PDF]] |
| Nov 2026 | The admin is locked to this PC while preview mode (sign-in off) is on | A tunnel visitor cannot reach the admin | [[Lib local-request]], [[Lib access]] |
| Nov 2026 | The lineup of 17 design templates is approved | Template registry is data; add by adding an entry | [[Lib book design-templates]] |
| Nov 2026 | Flip book look: warm editorial, chosen by the client | Page-turn preview and the sample book on the home page | [[Doc flip-book]], [[Component book FlipBook]] |
| Nov 2026 | Stage 2 queue must support live status updates | The queue helper shows real-time status | [[07 Runbooks]] |
| 28 Nov 2026 | UX programme approved: audit the live UI first, apply the design language, then build in the agreed order (simple mode first) | Order of the roadmap items | [[Doc roadmap]], [[Doc ux-fix-plan]] |
| Nov 2026 | Never rewrite pushed history; back up before each push to `dev`; no tool names in repo text | Lovable syncs from git | [[07 Runbooks]], [[Doc AGENTS]] |
| Nov 2026 | Work is done for the client without handing over setup steps; ask only before destructive actions | The client is not technical | [[07 Runbooks]] |

## Open questions still recorded in the docs

- Lovable publish or own Cloudflare deploy for live? ([[Doc environments-and-go-live]])
- Which children's trims first? ([[Doc ideas publication-capabilities]])
- Real prices, bank details, contact details and last-order dates are still to be supplied ([[Doc roadmap]]).
