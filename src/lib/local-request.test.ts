import { describe, expect, it } from "vitest";
import { isLocalHostname, isLocalRequest } from "./local-request";

const make = (url: string, headers: Record<string, string> = {}, extra: Record<string, unknown> = {}) =>
  Object.assign(new Request(url, { headers }), extra);

describe("isLocalHostname", () => {
  it.each(["localhost", "LOCALHOST", "127.0.0.1", "[::1]", "::1"])("accepts %s", (h) => expect(isLocalHostname(h)).toBe(true));
  it.each(["", "example.com", "localhost.evil.com", "127.0.0.1.nip.io", "127.0.0.2", "192.168.1.5", "peso-backup-tipped.ngrok-free.dev", "[::2]", "0.0.0.0", "localhost."])("refuses %j", (h) => expect(isLocalHostname(h)).toBe(false));
});

describe("isLocalRequest", () => {
  it("accepts plain local requests on every local host form", () => {
    expect(isLocalRequest(make("http://localhost:8080/api/shop/prices"))).toBe(true);
    expect(isLocalRequest(make("http://127.0.0.1:4173/x"))).toBe(true);
    expect(isLocalRequest(make("http://[::1]:8080/x"))).toBe(true);
    expect(isLocalRequest(make("http://localhost/x", { host: "localhost:8080" }))).toBe(true);
    expect(isLocalRequest(make("http://localhost/x", { host: "[::1]:8080" }))).toBe(true);
  });
  it("refuses a public host", () => {
    expect(isLocalRequest(make("https://peso-backup-tipped.ngrok-free.dev/x"))).toBe(false);
    expect(isLocalRequest(make("http://192.168.1.20:8080/x"))).toBe(false);
  });
  it("refuses a local-looking Host header when the URL says otherwise, and the other way round", () => {
    expect(isLocalRequest(make("https://peso-backup-tipped.ngrok-free.dev/x", { host: "localhost:8080" }))).toBe(false);
    expect(isLocalRequest(make("http://localhost:8080/x", { host: "peso-backup-tipped.ngrok-free.dev" }))).toBe(false);
  });
  it.each([
    ["x-forwarded-for", "1.2.3.4"],
    ["x-forwarded-for", "127.0.0.1"],
    ["x-forwarded-host", "localhost"],
    ["x-forwarded-proto", "https"],
    ["x-forwarded-port", "443"],
    ["forwarded", "for=1.2.3.4;host=localhost"],
    ["x-real-ip", "1.2.3.4"],
    ["cf-connecting-ip", "1.2.3.4"],
    ["true-client-ip", "1.2.3.4"],
    ["via", "1.1 proxy"],
    ["ngrok-skip-browser-warning", "1"],
    ["ngrok-trace-id", "abc"],
  ])("refuses a request carrying %s (spoofed Host: localhost through a tunnel)", (name, value) => {
    expect(isLocalRequest(make("http://localhost:8080/x", { host: "localhost:8080", [name]: value }))).toBe(false);
  });
  it("refuses when the socket address is not loopback, accepts loopback forms", () => {
    const withIp = (ip: string) => make("http://localhost:8080/x", {}, { ip });
    expect(isLocalRequest(withIp("203.0.113.5"))).toBe(false);
    expect(isLocalRequest(withIp("127.0.0.1"))).toBe(true);
    expect(isLocalRequest(withIp("::1"))).toBe(true);
    expect(isLocalRequest(withIp("::ffff:127.0.0.1"))).toBe(true);
    const viaNode = (addr: string) => make("http://localhost:8080/x", {}, { runtime: { node: { req: { socket: { remoteAddress: addr } } } } });
    expect(isLocalRequest(viaNode("10.0.0.9"))).toBe(false);
    expect(isLocalRequest(viaNode("::1"))).toBe(true);
  });
  it("fails closed on junk input", () => {
    expect(isLocalRequest(null as never)).toBe(false);
    expect(isLocalRequest({} as never)).toBe(false);
    expect(isLocalRequest({ url: "not a url", headers: new Headers() } as never)).toBe(false);
    expect(isLocalRequest({ url: "http://localhost/x", headers: { get() { throw new Error("x"); } } } as never)).toBe(false);
  });
});
