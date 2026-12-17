import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AdminShell } from "./AdminShell";
import { unsavedGuard } from "@/lib/admin/unsaved-guard";

afterEach(() => {
  cleanup();
  unsavedGuard.reset();
  window.history.replaceState(null, "", "/");
});

describe("admin unsaved changes", () => {
  it("moves focus into the warning and returns it when editing continues", async () => {
    render(<AdminShell>{(section) => <p>{section} content</p>}</AdminShell>);
    act(() => unsavedGuard.set("overview", true));
    const destination = screen.getByRole("link", { name: "Orders" });
    destination.focus();
    fireEvent.click(destination);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "Keep editing" })).toHaveFocus());
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    await waitFor(() => expect(destination).toHaveFocus());
    expect(screen.getByText("overview content")).toBeVisible();
  });

  it("keeps the visited panel mounted and focuses the destination after continuing", async () => {
    render(<AdminShell>{(section) => <p>{section} content</p>}</AdminShell>);
    act(() => unsavedGuard.set("overview", true));
    fireEvent.click(screen.getByRole("link", { name: "Orders" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue anyway" }));
    expect(screen.getByText("orders content")).toBeVisible();
    expect(screen.getByText("overview content")).not.toBeVisible();
    await waitFor(() => expect(screen.getByRole("main", { name: "Orders" })).toHaveFocus());
  });

  it("warns after history navigation while keeping the unsaved panel mounted", () => {
    render(<AdminShell>{(section) => <p>{section} content</p>}</AdminShell>);
    act(() => unsavedGuard.set("overview", true));
    act(() => {
      window.history.pushState(null, "", "#orders");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.getByRole("status")).toHaveTextContent("Unsaved changes in Overview");
    expect(screen.getByText("overview content")).not.toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Return to those changes" }));
    expect(screen.getByText("overview content")).toBeVisible();
  });

  it("clears the notice after history returns to the unsaved section", () => {
    render(<AdminShell>{(section) => <p>{section} content</p>}</AdminShell>);
    act(() => unsavedGuard.set("overview", true));
    act(() => { window.history.pushState(null, "", "#orders"); window.dispatchEvent(new PopStateEvent("popstate")); });
    expect(screen.getByRole("status")).toHaveTextContent("Unsaved changes in Overview");
    act(() => { window.history.pushState(null, "", "#overview"); window.dispatchEvent(new PopStateEvent("popstate")); });
    act(() => unsavedGuard.set("overview", false));
    act(() => { window.history.pushState(null, "", "#orders"); window.dispatchEvent(new PopStateEvent("popstate")); });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("dismisses an earlier warning when history moves to another section", async () => {
    render(<AdminShell>{(section) => <p>{section} content</p>}</AdminShell>);
    act(() => unsavedGuard.set("overview", true));
    fireEvent.click(screen.getByRole("link", { name: "Orders" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    act(() => { window.history.pushState(null, "", "#templates"); window.dispatchEvent(new PopStateEvent("popstate")); });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByText("templates content")).toBeVisible();
    await waitFor(() => expect(screen.getByRole("main", { name: "Templates" })).toHaveFocus());
  });
});
