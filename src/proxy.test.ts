/** @jest-environment node */
import { beforeEach, describe, expect, it } from "@jest/globals";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { SESSION_IDLE_MS, verifySessionToken } from "@/server/auth/session-token";
import { sessionSecret } from "@/server/auth/session-cookie";
import { resetDb } from "@/server/db/mock-db";
import { sessionFor } from "@/test/api";
import { config, proxy } from "./proxy";

const ORIGIN = "http://localhost:3000";

beforeEach(() => {
  resetDb();
});

async function visit(path: string, signedIn: boolean | "idle") {
  const headers = new Headers();
  if (signedIn === "idle") {
    const idleSince = new Date(Date.now() - SESSION_IDLE_MS);
    headers.set("cookie", await sessionFor("usr_demo", { now: idleSince }));
  } else if (signedIn) {
    headers.set("cookie", await sessionFor("usr_demo"));
  }
  const response = await proxy(new NextRequest(new URL(path, ORIGIN), { headers }));
  const location = response.headers.get("location");
  return {
    status: response.status,
    location: location ? location.replace(ORIGIN, "") : null,
    cookie: response.cookies.get("mw_session"),
  };
}

describe("proxy", () => {
  it.each([
    ["/home", "/login?returnTo=%2Fhome"],
    ["/transfer/review?step=2", "/login?returnTo=%2Ftransfer%2Freview%3Fstep%3D2"],
    ["/", "/login"],
  ])("sends a signed-out visit to %s to %s", async (path, location) => {
    expect(await visit(path, false)).toMatchObject({ status: 307, location });
  });

  it.each([
    ["/login", "/home"],
    ["/", "/home"],
  ])("sends a signed-in visit to %s to %s", async (path, location) => {
    expect(await visit(path, true)).toMatchObject({ status: 307, location });
  });

  it.each([
    ["/home", true],
    ["/login", false],
    ["/login?returnTo=/home", false],
  ])("lets %s through (signed in: %s)", async (path, signedIn) => {
    expect(await visit(path, signedIn)).toMatchObject({ status: 200, location: null });
  });

  it("renews the idle expiry of a live session on every page visit (G4)", async () => {
    const { cookie } = await visit("/home", true);
    const claims = await verifySessionToken(cookie?.value, sessionSecret());
    expect(claims?.expiresAt).toBeGreaterThan(Date.now() + SESSION_IDLE_MS - 5_000);
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
  });

  it("sends an idle session to login, says why and clears the cookie (G4)", async () => {
    const result = await visit("/home", "idle");
    expect(result).toMatchObject({
      status: 307,
      location: "/login?returnTo=%2Fhome&reason=expired",
    });
    expect(result.cookie?.value).toBe("");
  });

  it("lets /login?reason=expired through even with a live cookie, and clears it (no loop)", async () => {
    const result = await visit("/login?reason=expired", true);
    expect(result).toMatchObject({ status: 200, location: null });
    expect(result.cookie?.value).toBe("");
  });

  it.each([["same-origin"], ["none"]])(
    "clears a live cookie on /login?reason=expired when Sec-Fetch-Site is %s",
    async (site) => {
      const response = await proxy(
        new NextRequest(new URL("/login?reason=expired", ORIGIN), {
          headers: { cookie: await sessionFor("usr_demo"), "sec-fetch-site": site },
        }),
      );
      expect(response.status).toBe(200);
      expect(response.cookies.get("mw_session")?.value).toBe("");
    },
  );

  it("a link from another site to /login?reason=expired does not sign anyone out (ADR-037)", async () => {
    const response = await proxy(
      new NextRequest(new URL("/login?reason=expired", ORIGIN), {
        headers: { cookie: await sessionFor("usr_demo"), "sec-fetch-site": "cross-site" },
      }),
    );
    // Let through, not bounced to /home (a revoked session would loop with the DAL).
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.cookies.get("mw_session")).toBeUndefined();
  });

  it("treats a forged cookie as signed out", async () => {
    const response = await proxy(
      new NextRequest(new URL("/home", ORIGIN), {
        headers: { cookie: "mw_session=usr_demo.9999999999999.forged" },
      }),
    );
    expect(response.headers.get("location")).toBe(`${ORIGIN}/login?returnTo=%2Fhome`);
  });

  it.each([
    ["/", true],
    ["/login", true],
    ["/home", true],
    ["/transfer/review", true],
    ["/homepage", true],
    ["/design-system", true],
    ["/no-existe", true],
    ["/apidocs", true],
    ["/home/notes.txt", true],
    ["/api", false],
    ["/api/me", false],
    ["/_next/static/chunk.js", false],
    ["/favicon.ico", false],
  ])("matcher: runs on %s → %s (every page gets the CSP)", (url, expected) => {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(expected);
  });
});

describe("proxy: Content-Security-Policy (ADR-029, G1)", () => {
  async function page(path: string) {
    const response = await proxy(
      new NextRequest(new URL(path, ORIGIN), { headers: { cookie: await sessionFor("usr_demo") } }),
    );
    const policy = response.headers.get("content-security-policy") ?? "";
    // NextResponse.next({ request }) forwards overridden request headers this way.
    const forwarded = response.headers.get("x-middleware-request-content-security-policy");
    return { policy, forwarded, nonce: /'nonce-([^']+)'/.exec(policy)?.[1] };
  }

  it("sends a nonce-based policy on the response and to Next on the request", async () => {
    const { policy, forwarded, nonce } = await page("/home");
    expect(nonce).toBeTruthy();
    expect(policy).toContain("'strict-dynamic'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(forwarded).toBe(policy);
  });

  it("uses a new nonce for every request", async () => {
    expect((await page("/home")).nonce).not.toBe((await page("/home")).nonce);
  });

  it("also protects pages without a session, like the expired-session login", async () => {
    const response = await proxy(new NextRequest(new URL("/login?reason=expired", ORIGIN)));
    expect(response.headers.get("content-security-policy")).toContain("'nonce-");
  });
});
