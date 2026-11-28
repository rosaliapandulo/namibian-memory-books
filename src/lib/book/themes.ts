import { DESIGN_TEMPLATES, type DesignTemplate } from "./design-templates";
import { resolveTemplateId } from "./template-aliases";

// Book themes: each curates cover designs from the shared template registry; add a theme here without touching the editor.
export type BookTheme = { id: string; name: string; description: string; sample: DesignTemplate["sample"]; templateIds: string[] };

export const BOOK_THEMES: BookTheme[] = [
  { id: "baby", name: "Baby & newborn", description: "First smiles, first steps, first everything.", sample: "baby", templateIds: ["pale-pink-baby", "childrens-story-book"] },
  { id: "first-birthday", name: "First birthday & milestones", description: "Little milestones worth celebrating.", sample: "baby", templateIds: ["pale-pink-baby", "orange-cream-birthday"] },
  { id: "birthday", name: "Birthday celebrations", description: "Parties, cakes and another great year.", sample: "birthday", templateIds: ["orange-cream-birthday", "yellow-black-friends"] },
  { id: "wedding", name: "Weddings & engagements", description: "From the proposal to the last dance.", sample: "wedding", templateIds: ["cream-gold-wedding", "soft-rose-anniversary", "charcoal-album", "portrait-gallery"] },
  { id: "anniversary", name: "Anniversaries & couples", description: "Your story together, year after year.", sample: "wedding", templateIds: ["soft-rose-anniversary", "cream-gold-wedding"] },
  { id: "graduation", name: "Graduation", description: "Celebrate the hard work and the big day.", sample: "graduation", templateIds: ["navy-gold-graduation", "school-yearbook"] },
  { id: "family", name: "Family memories", description: "Braais, reunions and stories to pass on.", sample: "family", templateIds: ["cream-green-family", "family-cookbook", "portrait-gallery"] },
  { id: "travel", name: "Travel & holidays", description: "From the Namib to the world.", sample: "travel", templateIds: ["dune-red-travel", "coast-travel", "bush-green-travel", "travel-magazine"] },
  { id: "friendship", name: "Friendship", description: "The people who make life fun.", sample: "birthday", templateIds: ["yellow-black-friends", "orange-cream-birthday"] },
  { id: "memorial", name: "Memorial & remembrance", description: "A gentle tribute to someone dear.", sample: "covers", templateIds: ["white-memorial", "charcoal-album", "portrait-gallery"] },
  { id: "general", name: "General photo album", description: "Any collection of favourite photos.", sample: "covers", templateIds: ["charcoal-album", "portrait-gallery", "cream-green-family"] },
  { id: "other", name: "Other special occasions", description: "Whatever you are celebrating.", sample: "family", templateIds: ["charcoal-album", "portrait-gallery"] },
];

export const getThemeTemplates = (theme: BookTheme): DesignTemplate[] =>
  theme.templateIds.map((id) => DESIGN_TEMPLATES.find((t) => t.id === id)).filter((t): t is DesignTemplate => !!t);
/** The theme that lists a template. An old template id finds the theme of the template that replaced it. */
export const themeForTemplate = (templateId: string | undefined) => {
  const id = resolveTemplateId(templateId);
  return BOOK_THEMES.find((t) => id && t.templateIds.includes(id));
};
export const getBookTheme = (id: string | undefined) => BOOK_THEMES.find((theme) => theme.id === id);
