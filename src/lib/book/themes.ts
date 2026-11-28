import { DESIGN_TEMPLATES, type DesignTemplate } from "./design-templates";

// Book themes: each curates cover designs from the shared template registry; add a theme here without touching the editor.
export type BookTheme = { id: string; name: string; description: string; sample: DesignTemplate["sample"]; templateIds: string[] };

export const BOOK_THEMES: BookTheme[] = [
  { id: "baby", name: "Baby & newborn", description: "First smiles, first steps, first everything.", sample: "baby", templateIds: ["photo-tiny-beginnings", "little-steps", "quiet-ivory"] },
  { id: "first-birthday", name: "First birthday & milestones", description: "Little milestones worth celebrating.", sample: "baby", templateIds: ["little-steps", "confetti-pop"] },
  { id: "birthday", name: "Birthday celebrations", description: "Parties, cakes and another great year.", sample: "birthday", templateIds: ["confetti-pop", "electric-kalahari"] },
  { id: "wedding", name: "Weddings & engagements", description: "From the proposal to the last dance.", sample: "wedding", templateIds: ["photo-golden-hour", "golden-vows", "silver-years", "quiet-ivory", "charcoal-gallery"] },
  { id: "anniversary", name: "Anniversaries & couples", description: "Your story together, year after year.", sample: "wedding", templateIds: ["photo-golden-hour", "silver-years", "golden-vows"] },
  { id: "graduation", name: "Graduation", description: "Celebrate the hard work and the big day.", sample: "graduation", templateIds: ["photo-big-day", "honour-roll", "electric-kalahari"] },
  { id: "family", name: "Family memories", description: "Braais, reunions and stories to pass on.", sample: "family", templateIds: ["sunday-table", "ocean-block", "namibia-sample-magazine"] },
  { id: "travel", name: "Travel & holidays", description: "From the Namib to the world.", sample: "travel", templateIds: ["photo-deadvlei", "photo-dune-walk", "photo-etosha", "red-dunes", "skeleton-coast", "ocean-block", "cover-sossusvlei", "cover-deadvlei", "cover-etosha", "cover-fish-river", "cover-skeleton-coast", "cover-swakopmund", "cover-spitzkoppe", "cover-kolmanskop", "cover-damaraland", "cover-zambezi", "namibia-sample-magazine", "magazine-coast"] },
  { id: "friendship", name: "Friendship", description: "The people who make life fun.", sample: "birthday", templateIds: ["confetti-pop", "ocean-block", "electric-kalahari"] },
  { id: "memorial", name: "Memorial & remembrance", description: "A gentle tribute to someone dear.", sample: "covers", templateIds: ["quiet-ivory", "silver-years", "charcoal-gallery", "gallery-portraits"] },
  { id: "general", name: "General photo album", description: "Any collection of favourite photos.", sample: "covers", templateIds: ["quiet-ivory", "charcoal-gallery", "sunday-table", "gallery-portraits"] },
  { id: "other", name: "Other special occasions", description: "Whatever you are celebrating.", sample: "family", templateIds: ["electric-kalahari", "ocean-block", "quiet-ivory"] },
];

export const getThemeTemplates = (theme: BookTheme): DesignTemplate[] =>
  theme.templateIds.map((id) => DESIGN_TEMPLATES.find((t) => t.id === id)).filter((t): t is DesignTemplate => !!t);
export const themeForTemplate = (templateId: string | undefined) => BOOK_THEMES.find((t) => templateId && t.templateIds.includes(templateId));
export const getBookTheme = (id: string | undefined) => BOOK_THEMES.find((theme) => theme.id === id);
