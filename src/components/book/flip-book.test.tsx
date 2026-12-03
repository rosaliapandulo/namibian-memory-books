import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";

const loader = vi.hoisted(() => ({ loadPageFlip: vi.fn() }));
vi.mock("@/lib/book/page-flip-loader", () => loader);

import { FlipBook } from "./FlipBook";

const design = (pageCount: number) => ({ ...migrateStudio({ title: "Etosha", order: [], layouts: [] }), pages: Array.from({ length: pageCount }, () => newStudioPage("full")) });

class FakeEngine {
  static last: FakeEngine | null = null;
  items: HTMLElement[] = [];
  handlers: Record<string, (e: { data: unknown }) => void> = {};
  destroyed = false;
  constructor(public el: HTMLElement, public settings: Record<string, unknown>) { FakeEngine.last = this; }
  loadFromHTML(items: HTMLElement[]) { this.items = items; }
  on(event: string, cb: (e: { data: unknown }) => void) { this.handlers[event] = cb; return this; }
  getCurrentPageIndex() { return 0; }
  getOrientation() { return "landscape" as const; }
  flipNext() {} flipPrev() {} flip() {} turnToPage() {} update() {} getPageCount() { return this.items.length; }
  destroy() { this.destroyed = true; }
}

describe("FlipBook", () => {
  beforeEach(() => { FakeEngine.last = null; loader.loadPageFlip.mockReset(); });

  it("shows the fallback when the page-turn engine cannot load", async () => {
    loader.loadPageFlip.mockRejectedValue(new Error("blocked"));
    render(<FlipBook design={design(4)} images={{}} fallback={<p>Plain preview</p>} />);
    await waitFor(() => expect(screen.getByText("Plain preview")).toBeTruthy());
  });

  it("hands the engine every sheet, with hard covers, and starts on the front cover", async () => {
    loader.loadPageFlip.mockResolvedValue(FakeEngine);
    render(<FlipBook design={design(4)} images={{}} />);
    await waitFor(() => expect(FakeEngine.last?.items.length).toBe(6));
    const items = FakeEngine.last!.items;
    expect(items[0]!.getAttribute("data-density")).toBe("hard");
    expect(items[5]!.getAttribute("data-density")).toBe("hard");
    expect(items[2]!.getAttribute("data-density")).toBeNull();
    await waitFor(() => expect(screen.getAllByText("Front cover").length).toBeGreaterThan(0));
    expect(FakeEngine.last!.settings["showCover"]).toBe(true);
  });

  it("pads an odd book with a blank page so spreads pair up", async () => {
    loader.loadPageFlip.mockResolvedValue(FakeEngine);
    render(<FlipBook design={design(3)} images={{}} />);
    await waitFor(() => expect(FakeEngine.last?.items.length).toBe(6));
  });

  it("offers a plain-text list of the pages", async () => {
    loader.loadPageFlip.mockResolvedValue(FakeEngine);
    render(<FlipBook design={design(2)} images={{}} />);
    await waitFor(() => expect(FakeEngine.last).not.toBeNull());
    const summary = screen.getByText("Reading tools").closest("summary")!;
    const disclosure = summary.closest("details")!;
    expect(disclosure.open).toBe(false);
    fireEvent.click(summary);
    expect(disclosure.open).toBe(true);
    expect(screen.getByRole("button", { name: "Page-turn sound" }).getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "Page list" }));
    await waitFor(() => expect(screen.getByRole("list", { name: "Pages in this book" })).toBeTruthy());
    const page = screen.getByRole("button", { name: "Page 1: no photos" });
    expect(document.activeElement?.getAttribute("aria-current")).toBe("page");
    fireEvent.click(page);
    expect(document.activeElement).toBe(summary);
  });

  it("puts the progress and tools in the supplied footer without moving the turn arrows", async () => {
    loader.loadPageFlip.mockResolvedValue(FakeEngine);
    function ReaderWithFooter() {
      const [footer, setFooter] = useState<HTMLDivElement | null>(null);
      return <><FlipBook design={design(2)} images={{}} controlsContainer={footer} /><div data-testid="reader-footer" ref={setFooter} /></>;
    }
    render(<ReaderWithFooter />);
    const footer = screen.getByTestId("reader-footer");
    const position = await screen.findByRole("status", {name: ""});
    await waitFor(() => expect(position.textContent).toBe("Front cover"));
    expect(footer).toContainElement(position);
    expect(footer).not.toContainElement(screen.getByRole("button", { name: "Next page" }));
    const summary = screen.getByText("Reading tools").closest("summary")!;
    expect(footer).toContainElement(summary);
    fireEvent.click(summary);
    fireEvent.click(screen.getByRole("button", { name: "Page list" }));
    expect(screen.getByRole("list", { name: "Pages in this book" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Page 1: no photos" }));
    expect(document.activeElement).toBe(summary);
  });

  it("tears the engine down when it is removed", async () => {
    loader.loadPageFlip.mockResolvedValue(FakeEngine);
    const { unmount } = render(<FlipBook design={design(2)} images={{}} />);
    await waitFor(() => expect(FakeEngine.last).not.toBeNull());
    const engine = FakeEngine.last!;
    unmount();
    expect(engine.destroyed).toBe(true);
  });
  it("autoplay with autoStart off shows a Play control and does not start the tour", async () => {
    loader.loadPageFlip.mockResolvedValue(FakeEngine);
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} unobserve() {} });
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as never;
    render(<FlipBook design={design(4)} images={{}} autoplay autoStart={false} />);
    const btn = await screen.findByRole("button", { name: /play tour/i });
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    vi.unstubAllGlobals();
  });
});
