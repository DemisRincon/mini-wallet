/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { isLoopbackHost, renewedSessionHeader, sessionCookieOptions } from "./session-cookie";
import { SESSION_MAX_MS } from "./session-token";
import type { UserId } from "@/domain/shared/ids.types";
import { env } from "@/server/env";

describe("session cookie flags", () => {
  const issuedAt = new Date("2026-12-16T12:00:00.000Z").getTime();

  it("is httpOnly, SameSite=Lax, site-wide and lives until the absolute limit", () => {
    expect(
      sessionCookieOptions(issuedAt, { host: "localhost:3000", nodeEnv: "development" }),
    ).toEqual({
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      expires: new Date(issuedAt + SESSION_MAX_MS),
    });
  });

  it("is Secure (HTTPS only) in production on a real host", () => {
    const options = sessionCookieOptions(issuedAt, {
      host: "mini-wallet.example",
      nodeEnv: "production",
    });
    expect(options.secure).toBe(true);
  });

  it("is Secure when the host is unknown: the safe default", () => {
    expect(sessionCookieOptions(issuedAt, { host: null, nodeEnv: "production" }).secure).toBe(true);
  });

  it.each(["localhost:3000", "127.0.0.1:3000", "[::1]:3000", "app.localhost"])(
    "is not Secure for a production build on this machine (%s): WebKit drops it on http",
    (host) => {
      expect(sessionCookieOptions(issuedAt, { host, nodeEnv: "production" }).secure).toBe(false);
    },
  );

  it("renews with the same rule, in production", async () => {
    const mutable = env as { NODE_ENV: string; SESSION_SECRET?: string };
    const before = { ...mutable };
    mutable.NODE_ENV = "production";
    mutable.SESSION_SECRET = "test-only-secret-of-at-least-32-characters";
    try {
      const claims = {
        userId: "usr_demo" as UserId,
        sid: "AAAAAAAAAAAAAAAAAAAAAA",
        issuedAt,
        expiresAt: issuedAt + 1,
      };
      const now = new Date(issuedAt);
      expect(await renewedSessionHeader(claims, now, "mini-wallet.example")).toContain("Secure");
      expect(await renewedSessionHeader(claims, now, "localhost:3000")).not.toContain("Secure");
    } finally {
      Object.assign(mutable, before);
    }
  });
});

describe("isLoopbackHost", () => {
  it.each([
    ["localhost", true],
    ["localhost:3212", true],
    ["app.localhost:3000", true],
    ["127.0.0.1:3000", true],
    ["[::1]:3000", true],
    ["mini-wallet-zeta.vercel.app", false],
    ["localhost.evil.example", false],
    ["127.0.0.1.evil.example", false],
    ["", false],
    [null, false],
  ])("%p → %p", (host, expected) => {
    expect(isLoopbackHost(host)).toBe(expected);
  });
});
