import { afterEach, describe, expect, it, vi } from "vitest";
import { formatServerError, logServerError } from "./server-log";

describe("server error log", () => {
  afterEach(() => vi.restoreAllMocks());

  it("formats route, message and time as one JSON line", () => {
    const line = formatServerError("/cart", new Error("boom"), new Date("2026-01-02T03:04:05.000Z"));
    expect(JSON.parse(line)).toMatchObject({ level: "error", route: "/cart", message: "boom", time: "2026-01-02T03:04:05.000Z" });
  });

  it("copes with non-error values and a missing route", () => {
    expect(JSON.parse(formatServerError(undefined, "plain text")).message).toBe("plain text");
    expect(JSON.parse(formatServerError(undefined, { a: 1 })).route).toBe("unknown");
  });

  it("does not leak query strings or secrets from the route", () => {
    const parsed = JSON.parse(formatServerError("https://x.test/orders?token=abc#h", new Error("e")));
    expect(parsed.route).toBe("/orders");
  });

  it("writes to the console and never throws", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => logServerError("/x", new Error("e"))).not.toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockImplementation(() => { throw new Error("console broke"); });
    expect(() => logServerError("/x", new Error("e"))).not.toThrow();
  });
});
