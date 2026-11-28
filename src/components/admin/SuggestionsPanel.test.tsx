import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SuggestionsPanel from "./SuggestionsPanel";

afterEach(cleanup);

const row = (over: Record<string, unknown> = {}) => ({ id: "a", createdAt: "2026-11-28T10:00:00.000Z", kind: "clipart", text: "A springbok", query: "springbok", email: "ann@example.com", page: "/create", panel: "Clip art panel", context: { browser: "Chrome" }, status: "new", note: "", similar: 3, ...over });
const serve = (rows: unknown[]) => vi.fn().mockImplementation(async (_url: string, init?: RequestInit) => new Response(JSON.stringify(init?.method === "PATCH" ? { ok: true } : { suggestions: rows }), { status: 200 }));

describe("SuggestionsPanel", () => {
  it("shows a plain empty state", async () => {
    render(<SuggestionsPanel fetchImpl={serve([])} />);
    expect(await screen.findByText("No suggestions yet")).toBeInTheDocument();
  });

  it("shows kind, text, search, page, count and an email link for the admin", async () => {
    render(<SuggestionsPanel fetchImpl={serve([row()])} />);
    expect(await screen.findByText("A springbok")).toBeInTheDocument();
    expect(screen.getByText("springbok")).toBeInTheDocument();
    expect(screen.getByText("/create")).toBeInTheDocument();
    expect(screen.getByText("3 alike")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ann@example.com" })).toHaveAttribute("href", "mailto:ann@example.com");
  });

  it("changes the status through the server", async () => {
    const f = serve([row()]);
    render(<SuggestionsPanel fetchImpl={f} />);
    fireEvent.change(await screen.findByLabelText(/Status of A springbok/), { target: { value: "planned" } });
    await waitFor(() => expect(f.mock.calls.some(([, init]) => (init as RequestInit | undefined)?.method === "PATCH" && String((init as RequestInit).body).includes("planned"))).toBe(true));
    await waitFor(() => expect(screen.getByLabelText(/Status of A springbok/)).toHaveValue("planned"));
  });

  it("saves a note when the field loses focus", async () => {
    const f = serve([row()]);
    render(<SuggestionsPanel fetchImpl={f} />);
    const note = await screen.findByLabelText(/Note on A springbok/);
    fireEvent.change(note, { target: { value: "ask the artist" } });
    fireEvent.blur(note);
    await waitFor(() => expect(f.mock.calls.some(([, init]) => String((init as RequestInit | undefined)?.body ?? "").includes("ask the artist"))).toBe(true));
  });

  it("filters by status and kind on the server", async () => {
    const f = serve([row()]);
    render(<SuggestionsPanel fetchImpl={f} />);
    await screen.findByText("A springbok");
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "new" } });
    fireEvent.change(screen.getByLabelText("Kind"), { target: { value: "font" } });
    await waitFor(() => expect(f.mock.calls.some(([url]) => String(url).includes("status=new") && String(url).includes("kind=font"))).toBe(true));
  });

  it("says plainly when suggestions cannot be loaded", async () => {
    render(<SuggestionsPanel fetchImpl={vi.fn().mockResolvedValue(new Response("{}", { status: 403 }))} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not be loaded/);
  });
});
