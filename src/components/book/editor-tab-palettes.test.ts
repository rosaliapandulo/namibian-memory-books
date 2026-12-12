import { expect, it } from "vitest";
import { TAB_PALETTES, TAB_PALETTE_KEY, TAB_PALETTE_ON_ACCENT, readTabPalette, writeTabPalette } from "./editor-tab-palettes";

function luminance(hex: string) {
  function channel(offset: number) {
    const v = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(first: string, second: string) {
  const a = luminance(first), b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

it("keeps normal and selected tab labels readable in every preset", () => {
  for (const preset of TAB_PALETTES) {
    expect(contrast(preset.tint, preset.ink)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(preset.accent, TAB_PALETTE_ON_ACCENT)).toBeGreaterThanOrEqual(4.5);
  }
});

it("remembers the choice on this device and falls back for unknown values", () => {
  localStorage.setItem(TAB_PALETTE_KEY, "unrecognised");
  expect(readTabPalette().id).toBe("bindery");
  writeTabPalette("slate");
  expect(readTabPalette().id).toBe("slate");
  localStorage.removeItem(TAB_PALETTE_KEY);
});
