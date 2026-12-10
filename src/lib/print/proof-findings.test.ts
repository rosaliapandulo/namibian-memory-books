import { describe, expect, it } from "vitest";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";
import { effectiveDpi } from "./geometry";
import { collectProofFindings, proofFindingLocation } from "./proof-findings";

describe("print proof findings", () => {
  it("compares real image density after crop zoom, not just file dimensions", () => {
    const photo = { width: 2400, height: 1800 };
    const frame = { w: 8 * 25.4, h: 6 * 25.4 };
    expect(effectiveDpi(photo, frame)).toBeCloseTo(300);
    expect(effectiveDpi(photo, frame, 2)).toBeCloseTo(150);
  });

  it("reports low resolution on the right page and counts missing dimensions once per spread", () => {
    const design = {
      ...migrateStudio({ title: "Proof", order: [], layouts: [] }),
      pages: [
        newStudioPage("full", ["invalid"]),
        newStudioPage("full", ["invalid"]),
        newStudioPage("full", ["small"]),
      ],
    };
    const locations = collectProofFindings(design, { small: { width: 160, height: 100 }, invalid: { width: 0, height: 100 } });
    expect(locations.map((item) => item.label)).toEqual(["Front cover", "Pages 1–2", "Page 3", "Back cover"]);
    expect([...locations[1]!.unmeasured]).toEqual(["invalid"]);
    expect(locations[1]!.issues.some((issue) => issue.rule === "photo-low-resolution")).toBe(false);
    const warning = locations[2]!.issues.find((issue) => issue.rule === "photo-low-resolution");
    expect(warning).toBeDefined();
    expect(proofFindingLocation(warning!)).toBe("Page 3, photo slot 1");
  });
});
