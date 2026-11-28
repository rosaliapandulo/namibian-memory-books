import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { useState } from "react";
import { OrdersPanel } from "./OrdersPanel";
import type { OrderRow } from "@/lib/account-data";
import type { StatusFilter } from "@/lib/admin/orders-view";

vi.mock("@/lib/account-data", () => ({ useUpdateOrder: () => vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/orders.functions", () => ({ notifyOrderStatus: vi.fn().mockResolvedValue({ sent: false, reason: "This status has no email." }) }));

const order = (n: string, name: string, status: string, total: number, day: number) =>
  ({
    id: n, order_number: n, status, payment_status: "pending", payment_method: "eft", total_cents: total, subtotal_cents: total, delivery_cents: 0,
    delivery_method: "collect", recipient_name: name, email: `${name.toLowerCase()}@x.na`, phone: "081", address_line1: null, address_line2: null,
    town: null, region: null, postal_code: null, customer_notes: null, admin_notes: null, created_at: `2026-03-0${day}T10:00:00Z`,
    order_items: [{ id: `${n}-i`, title: "Our year", size: "square-20", cover_type: "softcover", page_count: 20, quantity: 1, line_total_cents: total }],
  }) as unknown as OrderRow;

const data = [order("NMB-1", "Anna", "awaiting_payment", 0, 1), order("NMB-2", "Ben", "payment_submitted", 45000, 3)];

function Harness() {
  const [status, setStatus] = useState<StatusFilter>("all");
  return <OrdersPanel orders={data} loading={false} failed={false} status={status} onStatus={setStatus} />;
}

describe("OrdersPanel", () => {
  it("lists orders with status pills, counts on the chips and No prices set", () => {
    render(<Harness />);
    expect(screen.getByRole("columnheader", { name: /customer/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /all orders\s*2/i })).toBeInTheDocument();
    expect(screen.getByText("No prices set")).toBeInTheDocument();
    expect(screen.getByText("Proof of payment received", { selector: "span" })).toBeInTheDocument();
  });
  it("searches and filters", () => {
    render(<Harness />);
    fireEvent.change(screen.getByLabelText("Search orders"), { target: { value: "ben" } });
    expect(screen.queryByText("Anna")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Search orders"), { target: { value: "zzz" } });
    expect(screen.getByText("Nothing matches")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Search orders"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /^awaiting payment/i }));
    expect(screen.queryByText("Ben")).not.toBeInTheDocument();
    expect(screen.getByText("Anna")).toBeInTheDocument();
  });
  it("opens a drawer with items and actions, and closes it with Escape", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Open order NMB-2" }));
    const dlg = screen.getByRole("dialog", { name: "Order NMB-2" });
    expect(within(dlg).getByText(/1 × Our year/)).toBeInTheDocument();
    expect(within(dlg).getByLabelText("Order status")).toBeInTheDocument();
    expect(within(dlg).getByRole("button", { name: /move to .paid./i })).toBeInTheDocument();
    expect(within(dlg).getByText(/not recorded yet/i)).toBeInTheDocument();
    fireEvent.keyDown(dlg, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
