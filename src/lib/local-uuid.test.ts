import { describe, expect, it } from "vitest";
import { localUuid } from "./local-uuid";

describe("local book identifiers", () => {
  it("uses the native API in a secure context", () => {
    const identifier = "00000000-0000-4000-8000-000000000001";
    expect(localUuid({ randomUUID: () => identifier, getRandomValues: () => { throw Error("fallback"); } })).toBe(identifier);
  });

  it("uses secure random bytes and valid v4 UUID bits without randomUUID", () => {
    const source = { getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto) };
    const identifiers = Array.from({ length: 20 }, () => localUuid(source));
    expect(new Set(identifiers).size).toBe(identifiers.length);
    for (const identifier of identifiers) expect(identifier).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  });
});
