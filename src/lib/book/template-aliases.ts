/**
 * Old template ids that still work. A saved book, a bookmarked link or an occasion page may still carry an id from before the
 * line-up was simplified to 16 templates. `getDesignTemplate` turns each one into the template that replaced it. `art` names
 * the cover art choice (see CoverArt in design-templates.ts) the old design had, so an old link still opens the same cover.
 * This file has no imports on purpose: both design-templates.ts and studio helpers can read it.
 */
export type TemplateAlias = { to: string; art?: string };

export const TEMPLATE_ALIASES: Record<string, TemplateAlias> = {
  "golden-vows": { to: "cream-gold-wedding" },
  "photo-golden-hour": { to: "cream-gold-wedding" },
  "silver-years": { to: "soft-rose-anniversary" },
  "little-steps": { to: "pale-pink-baby" },
  "photo-tiny-beginnings": { to: "pale-pink-baby" },
  "confetti-pop": { to: "orange-cream-birthday" },
  "honour-roll": { to: "navy-gold-graduation" },
  "photo-big-day": { to: "navy-gold-graduation" },
  "ocean-block": { to: "school-yearbook" },
  "sunday-table": { to: "cream-green-family" },
  "red-dunes": { to: "dune-red-travel" },
  "photo-dune-walk": { to: "dune-red-travel" },
  "photo-deadvlei": { to: "dune-red-travel" },
  "cover-sossusvlei": { to: "dune-red-travel", art: "sossusvlei" },
  "cover-deadvlei": { to: "dune-red-travel", art: "deadvlei" },
  "cover-spitzkoppe": { to: "dune-red-travel", art: "spitzkoppe" },
  "cover-kolmanskop": { to: "dune-red-travel", art: "kolmanskop" },
  "cover-damaraland": { to: "dune-red-travel", art: "damaraland" },
  "skeleton-coast": { to: "coast-travel" },
  "cover-skeleton-coast": { to: "coast-travel", art: "skeleton-coast" },
  "cover-swakopmund": { to: "coast-travel", art: "swakopmund" },
  "cover-fish-river": { to: "coast-travel", art: "fish-river" },
  "cover-etosha": { to: "bush-green-travel", art: "etosha" },
  "photo-etosha": { to: "bush-green-travel" },
  "cover-zambezi": { to: "bush-green-travel", art: "zambezi" },
  "magazine-coast": { to: "travel-magazine" },
  "namibia-sample-magazine": { to: "travel-magazine" },
  "electric-kalahari": { to: "yellow-black-friends" },
  "quiet-ivory": { to: "charcoal-album" },
  "white-memorial": { to: "charcoal-album" },
  "charcoal-gallery": { to: "charcoal-album" },
  "gallery-portraits": { to: "portrait-gallery" },
};

/** The id a template is called today: new ids stay as they are, old ids turn into their replacement. */
export const resolveTemplateId = (id: string | undefined): string | undefined =>
  id && TEMPLATE_ALIASES[id] ? TEMPLATE_ALIASES[id]!.to : id;
