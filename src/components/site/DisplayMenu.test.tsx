import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DisplayMenu } from "./DisplayMenu";
import { PREFS_KEY, __resetPrefsCacheForTests, getPrefs } from "@/lib/prefs/prefs";

beforeEach(() => {
  localStorage.clear();
  __resetPrefsCacheForTests();
});
afterEach(cleanup);

async function open() {
  render(<DisplayMenu />);
  fireEvent.click(screen.getByRole("button", { name: "Display and accessibility" }));
  const user = { click: async (el: Element) => void fireEvent.click(el), keyboard: async (_k: string) => void fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" }) };
  return { user, panel: await screen.findByRole("dialog") };
}

describe("DisplayMenu", () => {
  it("opens a panel with every control in plain words", async () => {
    const { panel } = await open();
    const q = within(panel);
    expect(q.getByRole("radio", { name: "Light" })).toBeTruthy();
    expect(q.getByRole("radio", { name: "Dark" })).toBeTruthy();
    expect(q.getByRole("radio", { name: "Same as device" })).toBeTruthy();
    expect(q.getByRole("button", { name: /^A, normal size/ })).toBeTruthy();
    expect(q.getByRole("button", { name: /^A\+, larger/ })).toBeTruthy();
    expect(q.getByRole("button", { name: /^A\+\+, largest/ })).toBeTruthy();
    for (const name of ["High contrast", "Reduce motion", "Readable font", "Underline links"]) expect(q.getByRole("switch", { name })).toBeTruthy();
    expect(q.getByRole("button", { name: "Reset my workspace" })).toBeTruthy();
    expect(panel.textContent).not.toMatch(/—/);
  });

  it("marks the current text size and changes it", async () => {
    const { user, panel } = await open();
    const q = within(panel);
    expect(q.getByRole("button", { name: /^A, normal size/ }).getAttribute("aria-pressed")).toBe("true");
    await user.click(q.getByRole("button", { name: /^A\+\+, largest/ }));
    expect(q.getByRole("button", { name: /^A\+\+, largest/ }).getAttribute("aria-pressed")).toBe("true");
    expect(q.getByRole("button", { name: /^A, normal size/ }).getAttribute("aria-pressed")).toBe("false");
    expect(getPrefs().textScale).toBe(130);
    expect(JSON.parse(localStorage.getItem(PREFS_KEY)!).textScale).toBe(130);
  });

  it("picks a theme and flips each switch", async () => {
    const { user, panel } = await open();
    const q = within(panel);
    await user.click(q.getByRole("radio", { name: "Dark" }));
    expect(getPrefs().theme).toBe("dark");
    await user.click(q.getByRole("radio", { name: "Same as device" }));
    expect(getPrefs().theme).toBe("system");
    await user.click(q.getByRole("switch", { name: "High contrast" }));
    await user.click(q.getByRole("switch", { name: "Reduce motion" }));
    await user.click(q.getByRole("switch", { name: "Readable font" }));
    await user.click(q.getByRole("switch", { name: "Underline links" }));
    const p = getPrefs();
    expect([p.contrast, p.reduceMotion, p.readableFont, p.underlineLinks]).toEqual(["high", "on", true, true]);
    expect(q.getByRole("switch", { name: "High contrast" }).getAttribute("aria-checked")).toBe("true");
  });

  it("asks first, says what is lost, then resets to the defaults", async () => {
    const { user, panel } = await open();
    await user.click(within(panel).getByRole("radio", { name: "Dark" }));
    await user.click(within(panel).getByRole("button", { name: "Reset my workspace" }));
    const ask = await screen.findByRole("alertdialog");
    expect(ask.textContent).toMatch(/theme, text size/i);
    expect(ask.textContent).toMatch(/your books and photos are not touched/i);
    expect(ask.textContent).not.toMatch(/—/);
    expect(getPrefs().theme).toBe("dark");
    await user.click(within(ask).getByRole("button", { name: "Reset my workspace" }));
    expect(getPrefs().theme).toBe("light");
    expect(localStorage.getItem(PREFS_KEY)).toBeNull();
  });

  it("keeps the settings when the reset is cancelled", async () => {
    const { user, panel } = await open();
    await user.click(within(panel).getByRole("radio", { name: "Dark" }));
    await user.click(within(panel).getByRole("button", { name: "Reset my workspace" }));
    const ask = await screen.findByRole("alertdialog");
    await user.click(within(ask).getByRole("button", { name: "Keep my settings" }));
    expect(getPrefs().theme).toBe("dark");
  });

  it("closes with Escape and returns focus to the button", async () => {
    const { user } = await open();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Display and accessibility" })));
  });

  it("gives every row a 44px target", async () => {
    const { panel } = await open();
    for (const b of within(panel).getAllByRole("button")) expect(b.className).toMatch(/h-11/);
    for (const l of panel.querySelectorAll("label")) expect(l.className).toMatch(/min-h-11/);
  });
});
