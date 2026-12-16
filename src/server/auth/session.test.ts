/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { sessionCookieOptions } from "./session";

describe("session cookie flags", () => {
  const expires = new Date("2026-12-16T14:00:00.000Z");

  it("is httpOnly, SameSite=Lax, site-wide and expires with the token", () => {
    expect(sessionCookieOptions(expires, "development")).toEqual({
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      expires,
    });
  });

  it("is Secure (HTTPS only) in production", () => {
    expect(sessionCookieOptions(expires, "production").secure).toBe(true);
  });
});
