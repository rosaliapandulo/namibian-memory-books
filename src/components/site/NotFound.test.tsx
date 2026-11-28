import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);

import { NOT_FOUND_TITLE, NotFound } from "./NotFound";

afterEach(cleanup);

describe("NotFound", () => {
  it("has one H1 and helpful links to the shop, occasions and contact", () => {
    render(<NotFound />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/", "/shop", "/occasions", "/contact"]));
  });
  it("sets its own page title without an em dash", () => {
    render(<NotFound />);
    expect(document.title).toBe("Page not found | Namibian Memory Books");
    expect(NOT_FOUND_TITLE).not.toContain("—");
  });
});
