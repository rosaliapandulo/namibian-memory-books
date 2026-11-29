---
type: doc
area: docs
status: generated
tags: [area/docs, doc]
path: docs/photobubble-re-findings.md
updated: 2026-11-29
generated: true
---

# Photobubble front-end study: findings

- File: `docs/photobubble-re-findings.md` (22.4 KB), open it in the repo; this note is a map, not a copy.

**Summary.** Studied 15 November 2026 on the client PC from photobubble.co.uk's publicly delivered pages,

## Outline

- 1. Architecture in one picture
- 2. Product and variation model (WooCommerce)
- 3. "Start Creating" → project → designer
- 4. Editor host ⇄ designer contract (from the public loader hub.min.js)
- 5. Store-side REST API (/wp-json/mc/v1, public route index)
- 6. Cart and order
- 7. Editor internals, as far as the public scripts show them (REA pass)
- 7.1 How the iframe is actually started
- 7.2 Full Hub API client in the loader
- 7.3 Messages between designer and host (complete list)
- 7.4 Store plugin scripts
- 7.5 Live-page check (REA run live)
- 7.6 What this means for our build
- 8. What we still could not see
- 9. Method and tools
- 10. Re-run of the two timed-out bundles (16 November 2026)
- 11. Public information about the designer vendor (ideas only)
- 12. Patterns in comparable photo-book editors (public help pages and reviews)
- 13. Still open

Back to [[Docs index]].
