import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FinishingOption } from "./FinishingOption";

describe("FinishingOption", () => {
  it("is a tick box with the admin's price", () => {
    const change = vi.fn();
    render(<FinishingOption priceCents={25000} checked={false} onChange={change} problemCount={0} bookTitle="Etosha" />);
    expect(screen.getByText(/per book/).textContent).toMatch(/250/);
    fireEvent.click(screen.getByRole("checkbox", { name: /Finish my book for me/ }));
    expect(change).toHaveBeenCalledWith(true);
    expect(screen.queryByText("Not sure? Let us finish it for you")).toBeNull();
  });
  it("is offered as a suggestion when the checks found problems", () => {
    render(<FinishingOption priceCents={25000} checked={false} onChange={() => undefined} problemCount={2} bookTitle="" />);
    expect(screen.getByText("Not sure? Let us finish it for you")).toBeTruthy();
  });
  it("asks for a quote, with no tick box, when the admin has set no price", () => {
    render(<FinishingOption priceCents={undefined} checked={false} onChange={() => undefined} problemCount={0} bookTitle="Etosha" />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.getByText(/Finishing service: ask us for a quote/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ask on WhatsApp" }).getAttribute("href")).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  });
});
