/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { sessionFor } from "@/test/api";
import { config, proxy } from "./proxy";

const ORIGIN = "http://localhost:3000";

async function visit(path: string, signedIn: boolean) {
  const headers = new Headers();
  if (signedIn) headers.set("cookie", await sessionFor("usr_demo"));
  const response = await proxy(new NextRequest(new URL(path, ORIGIN), { headers }));
  const location = response.headers.get("location");
  return { status: response.status, location: location ? location.replace(ORIGIN, "") : null };
}

describe("proxy", () => {
  it.each([
    ["/home", "/login?returnTo=%2Fhome"],
    ["/transfer/review?step=2", "/login?returnTo=%2Ftransfer%2Freview%3Fstep%3D2"],
    ["/", "/login"],
  ])("sends a signed-out visit to %s to %s", async (path, location) => {
    expect(await visit(path, false)).toEqual({ status: 307, location });
  });

  it.each([
    ["/login", "/home"],
    ["/", "/home"],
  ])("sends a signed-in visit to %s to %s", async (path, location) => {
    expect(await visit(path, true)).toEqual({ status: 307, location });
  });

  it.each([
    ["/home", true],
    ["/login", false],
    ["/login?returnTo=/home", false],
  ])("lets %s through (signed in: %s)", async (path, signedIn) => {
    expect(await visit(path, signedIn)).toEqual({ status: 200, location: null });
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
    ["/homepage", false],
    ["/api/me", false],
    ["/design-system", false],
    ["/_next/static/chunk.js", false],
  ])("matcher: runs on %s → %s", (url, expected) => {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(expected);
  });
});
