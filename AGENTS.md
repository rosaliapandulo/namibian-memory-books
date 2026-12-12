<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- The /create flow uses a local visual studio with independent cover and page design persisted alongside original photo blobs in IndexedDB; migrate legacy 1/2/3-photo drafts without dropping images and never require sign-in for local editing.
- Keep studio document operations in src/lib/book/studio.ts and rendering/tools in focused book components; reuse the shared page renderer and layout geometry so previews match edits.
- Front-cover styles share the studio cover renderer and style registry; selection changes only cover styling, not customer content or interior typography, and the back-cover gallery retains its original four choices.
- Existing navigation destinations for unfinished book, cart, order, and administration workflows have explicit unavailable-state routes without data access; this preserves typed links without pretending those workflows are implemented.
- Storefront cover galleries and sample books use the studio template registry and shared cover renderer; this keeps the selected cover identical in the unified editor.
- New creation links carry validated occasion/template selections into /create after restoring IndexedDB drafts; cover switches require confirmation and preserve existing interior pages to avoid data loss.
- Page layout thumbnails and book rendering use the same percentage rectangles in the layout registry; categories filter that registry so selections cannot diverge from saved page geometry. Current layouts target individual pages, not cross-binding spread documents.
- Free-form cover objects live in StudioCover.items (percent geometry, array order = stacking) with operations in studio.ts; this keeps template text/photo intact while adding movable elements.
- Template photos and interior slots store optional PhotoFrame overrides and share PhotoElement gesture/rendering code; absent overrides preserve legacy geometry and a completed gesture creates one undo step. Crop gestures change only the image focal point/zoom, never frame dimensions; rotation-aware bounds protect the trimmed page.
- Crop mode uses one shared contextual panel and crop-only document patches; frame tools and handles remain outside it to prevent accidental geometry changes.
- Editor page selection follows stable page IDs with bounded index fallback after deletion; thumbnail artwork is noninteractive and horizontal swipes never select a page.
- In-book photo picking targets cover/page IDs and exact slots; free interior photos are marked slots with saved frame geometry and survive layout switches through the shared renderer.

- Before any work on the website or editor, read `docs/site-skill/SKILL.md` (who does what, design and editor rules).
