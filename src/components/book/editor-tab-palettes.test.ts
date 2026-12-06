import { expect, it } from "vitest";
import { TAB_PALETTES, TAB_PALETTE_KEY, TAB_PALETTE_ON_ACCENT, readTabPalette, writeTabPalette } from "./editor-tab-palettes";

function luminance(hex: string) {
  const channels = hex.slice(1).match(/.{2}/g)!.map((part) => {
    const v = Number.parseInt(part, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(first: string, second: string) {
  const l = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (l[0] + 0.05) / (l[1] + 0.05);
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
