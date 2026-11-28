---
type: hub
area: meta
status: hand-written
tags: [area/meta, hub, glossary]
path: .
updated: 2026-11-28
---

# 10 Glossary

Back to [[00 Home]].

| Term | Meaning |
| --- | --- |
| **Studio** | The full-screen book editor at `/create` and the document it edits (`StudioDesign`). "Studio shell" is its frame. See [[03 Editor and book model]]. |
| **Shell classic** | The old editor layout inside the normal site, kept behind `?shell=classic`. The studio shell is the default ([[Lib book studio-shell]]). |
| **Simple mode** | Editor mode that shows only Photos, Text, Layouts and Cover on the tool rail and tucks the rest under "More". On unless the visitor turns it off ([[Lib book simple-mode]]). |
| **Slot** | One photo place on a page, with a crop and an optional frame override. |
| **Item** | A free-form object on a cover or page (text box, photo frame, clip art) with percent geometry. Array order is stacking order. |
| **Layout** | A named set of slot rectangles in percent, shared by thumbnails and the renderer ([[Lib book layouts]]). |
| **Spread** | Two facing pages. Pages are added as spreads or singly. A picture across the fold is planned, not built. |
| **Trim** | The finished size of the book after cutting. 200 or 300 mm square here ([[Lib book print-spec]]). |
| **Bleed** | Extra artwork past the trim edge so no white shows after cutting. Assumed 3 mm ([[06 Print and PDF]]). |
| **Template** | A ready-made design: palette, cover style and layouts ([[Lib book design-templates]]). |
| **Interior template** | A template that carries finished pages as data, not just a cover and a layout list ([[Lib book template-data]]). |
| **Sample id** | A picture id like `s1` that points at a stock sample photo inside a template. Never a customer photo; ignored on save, upload and print ([[Lib book sample-images]]). |
| **Preview mode** | Dev and demo mode with sign-in off (`VITE_DISABLE_AUTH=true`, never in production). The admin is then locked to this PC ([[07 Runbooks]]). |
| **SiteImage** | The shape of a storefront picture: `src`, `srcSet`, `width`, `height`, `position` (focal point) ([[Lib site-images]]). |
| **Adapter** | A small piece that hides where data lives behind one interface, so the dev file store, D1 and the browser copy are swappable ([[01 Architecture]]). |
| **Binding** | A named resource handed to a Cloudflare Worker, such as the D1 database `nmb_shop` or the R2 bucket `PHONE_UPLOADS`. |
| **D1, R2** | Cloudflare's database and object storage ([[Data model]]). |
| **Dune Paper** | The chosen design direction ([[05 Design system]]). |
| **Feature folder** | A folder in `docs/features/` that records one feature and its status ([[Features]]). |
| **Pre-flight** | A screen that lists print problems before ordering (planned; warns but allows). |
| **Print contract** | The automated print rules every feature must keep passing (planned, see [[06 Print and PDF]]). |
| **Lovable** | The hosted builder this project is connected to. It manages the Supabase schema and some generated files ([[01 Architecture]]). |
| **Generated note** | A vault note with `generated: true`, rewritten by `tools/vault/build-vault.mjs`. |
