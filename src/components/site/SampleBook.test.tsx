import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const seen = vi.hoisted(() => ({ props: null as Record<string, unknown> | null }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("./LazyMount", () => ({ LazyMount: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/components/book/FlipBook", () => ({
  FlipBook: (p: Record<string, unknown>) => { seen.props = p; return <div data-testid="flip" />; },
}));

import { SampleBook } from "./SampleBook";

describe("SampleBook", () => {
  it("starts paused: the tour control is offered but nothing plays by itself", async () => {
    render(<SampleBook />);
    await vi.waitFor(() => expect(seen.props).not.toBeNull());
    expect(seen.props!["autoplay"]).toBe(true);
    expect(seen.props!["autoStart"]).toBe(false);
  });
});
