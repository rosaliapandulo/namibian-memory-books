import { z } from "zod";
import {
  DESIGN_TEMPLATES,
  coverEditionsFor,
  getDesignTemplate,
  withCoverArt,
  withCoverEdition,
  type DesignTemplate,
} from "./design-templates";
import { LAYOUTS } from "./layouts";
import { BOOK_THEMES, type BookTheme } from "./themes";

export const templateFields = z.object({
  baseId: z.string().refine((id) => DESIGN_TEMPLATES.some((t) => t.id === id)),
  themeIds: z
    .array(z.string().refine((id) => BOOK_THEMES.some((t) => t.id === id)))
    .min(1)
    .max(BOOK_THEMES.length),
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(400),
  coverTitle: z.string().trim().min(1).max(100),
  subtitle: z.string().trim().max(120),
  coverColour: z.string().regex(/^(|#[0-9a-fA-F]{6})$/),
  layout: z.string().refine((id) => id === "" || LAYOUTS.some((l) => l.id === id)),
});
export const catalogChange = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), id: z.string().max(60), fields: templateFields }),
  z.object({ action: z.literal("remove"), id: z.string().max(60) }),
]);
export type TemplateFields = z.infer<typeof templateFields>;
export type CatalogChange = z.infer<typeof catalogChange>;
export type TemplateCatalog = Record<string, TemplateFields | null>;

export function defaultsFor(base: DesignTemplate): TemplateFields {
  const themeIds = BOOK_THEMES.filter((t) => t.templateIds.includes(base.id)).map((t) => t.id);
  return {
    baseId: base.id,
    themeIds: themeIds.length ? themeIds : ["family"],
    name: base.name,
    description: base.description,
    coverTitle: base.coverTitle,
    subtitle: base.cover.subtitle,
    coverColour: "",
    layout: "",
  };
}

export function catalogTemplate(
  id: string | undefined,
  catalog: TemplateCatalog,
): DesignTemplate | undefined {
  if (!id) return undefined;
  if (id.includes("~ed:")) {
    const parts = id.split("~ed:");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return undefined;
    const key = parts[0];
    const editionId = parts[1];
    const base = catalogTemplate(key, catalog);
    return base ? withCoverEdition(base, editionId) : undefined;
  }
  if (id.includes("~")) {
    const [key, art] = id.split("~");
    const base = catalogTemplate(key, catalog);
    return base && art ? withCoverArt(base, art) : undefined;
  }
  const original = getDesignTemplate(id);
  const key = original?.id ?? id;
  if (!Object.hasOwn(catalog, key)) return original;
  const fields = catalog[key];
  if (!fields) return undefined;
  const source = DESIGN_TEMPLATES.find((t) => t.id === fields.baseId);
  const base = original ?? source;
  if (!base) return undefined;
  const palette =
    fields.coverColour && !base.activeArt && !base.coverEdition
      ? { ...base.palette, cover: fields.coverColour }
      : base.palette;
  return {
    ...base,
    id: key,
    name: fields.name,
    description: fields.description,
    coverTitle: fields.coverTitle,
    palette,
    cover: { ...base.cover, subtitle: fields.subtitle },
    ...(!base.coverArt?.length && base.id !== key ? { coverEditions: coverEditionsFor(base) } : {}),
    ...(fields.layout && !base.interior
      ? { layouts: [LAYOUTS.find((l) => l.id === fields.layout)!.id] }
      : {}),
    ...(base.interior
      ? {
          interior: {
            ...base.interior,
            palette,
            front: { ...base.interior.front, title: fields.coverTitle, subtitle: fields.subtitle },
          },
        }
      : {}),
  };
}

export function catalogIds(catalog: TemplateCatalog) {
  return [...new Set([...DESIGN_TEMPLATES.map((t) => t.id), ...Object.keys(catalog)])];
}

export function catalogTemplates(catalog: TemplateCatalog, theme?: BookTheme): DesignTemplate[] {
  const ids = theme
    ? [...new Set([...theme.templateIds, ...Object.keys(catalog)])]
    : catalogIds(catalog);
  return ids.flatMap((id) => {
    const fields = catalog[id];
    if (theme && !(fields ? fields.themeIds.includes(theme.id) : theme.templateIds.includes(id)))
      return [];
    const template = catalogTemplate(id, catalog);
    return template ? [template] : [];
  });
}
