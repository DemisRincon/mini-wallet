/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { sessionCookieOptions } from "./session-cookie";
import { SESSION_MAX_MS } from "./session-token";

describe("session cookie flags", () => {
  const issuedAt = new Date("2026-12-16T12:00:00.000Z").getTime();

  it("is httpOnly, SameSite=Lax, site-wide and lives until the absolute limit", () => {
    expect(sessionCookieOptions(issuedAt, "development")).toEqual({
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      expires: new Date(issuedAt + SESSION_MAX_MS),
    });
  });

  it("is Secure (HTTPS only) in production", () => {
    expect(sessionCookieOptions(issuedAt, "production").secure).toBe(true);
  });
});
