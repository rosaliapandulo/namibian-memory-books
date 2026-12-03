export const TAB_PALETTES = [
  { id: "bindery", name: "Bindery", accent: "#3d3028", tint: "#f1e9dd", ink: "#362921" },
  { id: "forest", name: "Forest", accent: "#284536", tint: "#e2ebe3", ink: "#21392c" },
  { id: "slate", name: "Slate Blue", accent: "#2b4158", tint: "#e2eaf2", ink: "#253a50" },
  { id: "clay", name: "Rosewood", accent: "#633c37", tint: "#f1e4df", ink: "#52312c" },
] as const;

export type TabPalette = (typeof TAB_PALETTES)[number];
export const TAB_PALETTE_KEY = "nmb-editor-tab-palette-v1";
export const TAB_PALETTE_ON_ACCENT = "#fffaf4";

export function tabPaletteFor(id: string | null): TabPalette {
  return TAB_PALETTES.find((preset) => preset.id === id) ?? TAB_PALETTES[0];
}

export function readTabPalette(): TabPalette {
  try {
    return tabPaletteFor(localStorage.getItem(TAB_PALETTE_KEY));
  } catch {
    return TAB_PALETTES[0];
  }
}

export function writeTabPalette(id: TabPalette["id"]) {
  try {
    localStorage.setItem(TAB_PALETTE_KEY, id);
  } catch {
    // The choice still applies for this editor session.
  }
}
