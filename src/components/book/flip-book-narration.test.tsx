import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";
import { withPageNarration } from "@/lib/narration/data";

const loader = vi.hoisted(() => ({ loadPageFlip: vi.fn() }));
vi.mock("@/lib/book/page-flip-loader", () => loader);

import { FlipBook } from "./FlipBook";

class FakeEngine {
  items: HTMLElement[] = [];
  constructor(public el: HTMLElement) {}
  loadFromHTML(items: HTMLElement[]) { this.items = items; }
  on() { return this; }
  getCurrentPageIndex() { return 1; }
  getOrientation() { return "landscape" as const; }
  flipNext() {} flipPrev() {} flip() {} turnToPage() {} update() {} destroy() {}
}

const base = () => ({ ...migrateStudio({ title: "Etosha", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full")] });

describe("FlipBook Read to me", () => {
  beforeEach(() => loader.loadPageFlip.mockReset());

  it("offers Read to me only when the book has recordings, and never plays by itself", async () => {
    loader.loadPageFlip.mockResolvedValue(FakeEngine);
    const plain = base();
    const { unmount } = render(<FlipBook design={plain} images={{}} />);
    await waitFor(() => expect(screen.getAllByText(/Pages? 1/).length).toBeGreaterThan(0));
    expect(screen.queryByRole("button", { name: "Read to me" })).toBeNull();
    unmount();

    const narrated = withPageNarration(base(), plain.pages[0]!.id, { audioId: "a", durationMs: 4000, bytes: 10, mime: "audio/webm" });
    const withAudio = { ...narrated, pages: plain.pages.map((p) => ({ ...p })) };
    withAudio.narration = { [withAudio.pages[0]!.id]: { audioId: "a", durationMs: 4000, bytes: 10, mime: "audio/webm" } };
    render(<FlipBook design={withAudio} images={{}} />);
    const button = await screen.findByRole("button", { name: "Read to me" });
    expect(button.getAttribute("data-read-to-me")).toBe("idle");
  });
});
