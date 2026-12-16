/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { clientIp } from "./client-ip";

describe("clientIp", () => {
  it("uses the first x-forwarded-for entry where the platform sets it (Vercel)", () => {
    expect(clientIp("203.0.113.10, 10.0.0.1", true)).toBe("203.0.113.10");
  });

  it("ignores x-forwarded-for elsewhere: a client could change it on every attempt", () => {
    expect(clientIp("203.0.113.10", false)).toBe("shared");
    expect(clientIp("198.51.100.7", false)).toBe("shared");
  });

  it("falls back to the shared bucket when the header is missing or empty", () => {
    expect(clientIp(null, true)).toBe("shared");
    expect(clientIp(" ", true)).toBe("shared");
  });
});
