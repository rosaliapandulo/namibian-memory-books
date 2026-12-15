export const LINEN_COLOURS = [
  "black",
  "baby-blue",
  "baby-pink",
  "white",
  "cream",
  "brown",
] as const;

export type LinenColourId = (typeof LINEN_COLOURS)[number];
export type LinenCoverStyle = "photo-window" | "foil-imprint";
export type FoilColourId = "gold" | "silver";

export interface LinenColourSpec {
  id: LinenColourId;
  name: string;
  swatchHex: string;
  clothBase: string;
  clothHighlight: string;
  clothShadow: string;
  boardBevel: string;
  darkCloth: boolean;
}

export interface LinenConfig {
  colour: LinenColourId;
  coverStyle: LinenCoverStyle;
  foilColour: FoilColourId;
  foilName: string;
  foilDate: string;
  photoId?: string | null | undefined;
}

export interface LinenSamplePhoto {
  id: string;
  key: string;
  label: string;
  url: string;
  thumbUrl: string;
}

export const LINEN_COLOUR_SPECS: readonly LinenColourSpec[] = [
  {
    id: "black",
    name: "Black",
    swatchHex: "#1E1D1B",
    clothBase: "#1E1D1B",
    clothHighlight: "#2E2C29",
    clothShadow: "#121110",
    boardBevel: "#151413",
    darkCloth: true,
  },
  {
    id: "baby-blue",
    name: "Baby blue",
    swatchHex: "#B6CDE0",
    clothBase: "#B6CDE0",
    clothHighlight: "#C9DCEC",
    clothShadow: "#9AB4CA",
    boardBevel: "#8FAAC0",
    darkCloth: false,
  },
  {
    id: "baby-pink",
    name: "Baby pink",
    swatchHex: "#E8C5CB",
    clothBase: "#E8C5CB",
    clothHighlight: "#F3D7DC",
    clothShadow: "#D1AAB1",
    boardBevel: "#C59CA4",
    darkCloth: false,
  },
  {
    id: "white",
    name: "White",
    swatchHex: "#F4F1EA",
    clothBase: "#F4F1EA",
    clothHighlight: "#FAF8F3",
    clothShadow: "#E2DDD2",
    boardBevel: "#D7D1C5",
    darkCloth: false,
  },
  {
    id: "cream",
    name: "Cream",
    swatchHex: "#E4D7BE",
    clothBase: "#E4D7BE",
    clothHighlight: "#EFE4CF",
    clothShadow: "#CDBEA1",
    boardBevel: "#C1B193",
    darkCloth: false,
  },
  {
    id: "brown",
    name: "Brown",
    swatchHex: "#5D4332",
    clothBase: "#5D4332",
    clothHighlight: "#705340",
    clothShadow: "#483325",
    boardBevel: "#3F2C20",
    darkCloth: true,
  },
] as const;

export const LINEN_COVER_STYLES: readonly {
  id: LinenCoverStyle;
  name: string;
  description: string;
}[] = [
  {
    id: "photo-window",
    name: "Photo window",
    description: "Recessed linen frame holding a cover photograph.",
  },
  {
    id: "foil-imprint",
    name: "Foil imprint",
    description: "Plain linen cloth pressed with metallic foil lettering.",
  },
] as const;

export const FOIL_COLOURS: readonly { id: FoilColourId; name: string }[] = [
  { id: "gold", name: "Gold Foil" },
  { id: "silver", name: "Silver Foil" },
] as const;

export const LINEN_SAMPLE_PHOTOS: readonly LinenSamplePhoto[] = [
  {
    id: "sample:wedding-field",
    key: "wedding-field",
    label: "Garden roses",
    url: "/samples/wedding-field.jpg",
    thumbUrl: "/samples/thumb/wedding-field.webp",
  },
  {
    id: "sample:dunes",
    key: "dunes",
    label: "Namib dunes",
    url: "/samples/dunes.jpg",
    thumbUrl: "/samples/thumb/dunes.webp",
  },
  {
    id: "sample:red-dune-crest-sunrise",
    key: "red-dune-crest-sunrise",
    label: "Dune sunrise",
    url: "/samples/red-dune-crest-sunrise.webp",
    thumbUrl: "/samples/thumb/red-dune-crest-sunrise.webp",
  },
  {
    id: "sample:walvis-bay-coast",
    key: "walvis-bay-coast",
    label: "Coastal horizon",
    url: "/samples/walvis-bay-coast.webp",
    thumbUrl: "/samples/thumb/walvis-bay-coast.webp",
  },
  {
    id: "sample:baby-feet-held",
    key: "baby-feet-held",
    label: "First days",
    url: "/samples/baby-feet-held.jpg",
    thumbUrl: "/samples/thumb/baby-feet-held.webp",
  },
  {
    id: "sample:family",
    key: "family",
    label: "Family portrait",
    url: "/samples/family.webp",
    thumbUrl: "/samples/thumb/family.webp",
  },
] as const;

export const DEFAULT_LINEN_COLOUR: LinenColourId = "cream";
export const DEFAULT_FOIL_NAME = "Clara & Lukas";
export const DEFAULT_FOIL_DATE = "14 October 2026";
export const DEFAULT_LINEN_PHOTO_ID = LINEN_SAMPLE_PHOTOS[0]!.id;

export const isLinenColourId = (value: unknown): value is LinenColourId =>
  typeof value === "string" && (LINEN_COLOURS as readonly string[]).includes(value);

export const isLinenCoverStyle = (value: unknown): value is LinenCoverStyle =>
  value === "photo-window" || value === "foil-imprint";

export const isFoilColourId = (value: unknown): value is FoilColourId =>
  value === "gold" || value === "silver";

export function getLinenColour(id: unknown): LinenColourSpec {
  return (
    LINEN_COLOUR_SPECS.find((c) => c.id === id) ??
    LINEN_COLOUR_SPECS.find((c) => c.id === DEFAULT_LINEN_COLOUR)!
  );
}

export function getLinenSamplePhoto(
  photoId: string | null | undefined,
): LinenSamplePhoto | undefined {
  if (!photoId) return undefined;
  return LINEN_SAMPLE_PHOTOS.find((p) => p.id === photoId || p.key === photoId);
}

export function defaultLinenConfig(overrides: Partial<LinenConfig> = {}): LinenConfig {
  const coverStyle = isLinenCoverStyle(overrides.coverStyle)
    ? overrides.coverStyle
    : "photo-window";
  return {
    colour: isLinenColourId(overrides.colour) ? overrides.colour : DEFAULT_LINEN_COLOUR,
    coverStyle,
    foilColour: isFoilColourId(overrides.foilColour) ? overrides.foilColour : "gold",
    foilName: typeof overrides.foilName === "string" ? overrides.foilName : DEFAULT_FOIL_NAME,
    foilDate: typeof overrides.foilDate === "string" ? overrides.foilDate : DEFAULT_FOIL_DATE,
    photoId:
      coverStyle === "foil-imprint"
        ? null
        : overrides.photoId !== undefined
          ? overrides.photoId
          : DEFAULT_LINEN_PHOTO_ID,
  };
}

export function normalizeLinenConfig(
  partial?: Partial<LinenConfig> | Record<string, unknown> | null,
): LinenConfig {
  if (!partial || typeof partial !== "object") return defaultLinenConfig();
  const coverStyle = isLinenCoverStyle(partial.coverStyle) ? partial.coverStyle : "photo-window";
  const photoId =
    coverStyle === "foil-imprint"
      ? null
      : typeof partial.photoId === "string" || partial.photoId === null
        ? partial.photoId
        : DEFAULT_LINEN_PHOTO_ID;
  return {
    colour: isLinenColourId(partial.colour) ? partial.colour : DEFAULT_LINEN_COLOUR,
    coverStyle,
    foilColour: isFoilColourId(partial.foilColour) ? partial.foilColour : "gold",
    foilName: typeof partial.foilName === "string" ? partial.foilName : DEFAULT_FOIL_NAME,
    foilDate: typeof partial.foilDate === "string" ? partial.foilDate : DEFAULT_FOIL_DATE,
    photoId,
  };
}
