import { DESIGN_TEMPLATES, type DesignTemplate } from "./design-templates";
import { resolveTemplateId } from "./template-aliases";

// Book themes: each curates cover designs from the shared template registry; add a theme here without touching the editor.
export type BookTheme = {
  id: string;
  name: string;
  description: string;
  sample: DesignTemplate["sample"];
  templateIds: string[];
};

export const BOOK_THEMES: BookTheme[] = [
  {
    id: "wedding",
    name: "Weddings & Anniversaries",
    description: "From the proposal to the last dance.",
    sample: "wedding",
    templateIds: ["cream-gold-wedding", "soft-rose-anniversary", "portrait-gallery"],
  },
  {
    id: "baby",
    name: "Baby’s First Year",
    description: "First smiles, first steps, first everything.",
    sample: "baby",
    templateIds: ["pale-pink-baby", "childrens-story-book"],
  },
  {
    id: "birthday",
    name: "Birthdays",
    description: "Parties, cakes and another great year.",
    sample: "birthday",
    templateIds: ["orange-cream-birthday", "yellow-black-friends"],
  },
  {
    id: "graduation",
    name: "Graduation & Achievements",
    description: "Celebrate the hard work and the big day.",
    sample: "graduation",
    templateIds: ["navy-gold-graduation", "school-yearbook"],
  },
  {
    id: "travel",
    name: "Travel & Adventures",
    description: "From the Namib to the world.",
    sample: "travel",
    templateIds: ["dune-red-travel", "coast-travel", "bush-green-travel", "travel-magazine"],
  },
  {
    id: "family",
    name: "Family & Everyday Moments",
    description: "Braais, reunions and stories to pass on.",
    sample: "family",
    templateIds: ["cream-green-family", "family-cookbook", "charcoal-album"],
  },
];

const LEGACY_THEME_ALIASES: Record<string, string> = {
  anniversary: "wedding",
  "first-birthday": "baby",
  friendship: "birthday",
  general: "family",
  other: "family",
};

export const getThemeTemplates = (theme: BookTheme): DesignTemplate[] =>
  theme.templateIds
    .map((id) => DESIGN_TEMPLATES.find((t) => t.id === id))
    .filter((t): t is DesignTemplate => !!t);

/** The theme that lists a template. An old template id finds the theme of the template that replaced it. */
export const themeForTemplate = (templateId: string | undefined) => {
  const id = resolveTemplateId(templateId);
  return BOOK_THEMES.find((t) => id && t.templateIds.includes(id));
};

export const getBookTheme = (id: string | undefined) => {
  if (!id || id === "memorial") return undefined;
  const resolved = LEGACY_THEME_ALIASES[id] ?? id;
  return BOOK_THEMES.find((theme) => theme.id === resolved);
};
