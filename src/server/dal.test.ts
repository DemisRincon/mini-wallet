/** @jest-environment node */
import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

const cookieJar = new Map<string, string>();
jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined),
  }),
}));
// During a request io() resolves at once (Next docs: functions/io).
jest.mock("next/cache", () => ({ cacheLife: () => {}, io: async () => {} }));

import { sessionSecret } from "@/server/auth/session-cookie";
import { SESSION_COOKIE, SESSION_IDLE_MS, verifySessionToken } from "@/server/auth/session-token";
import { getServices } from "@/server/container";
import { sessionFor } from "@/test/api";
import { resetDb } from "@/server/db/mock-db";
import type * as Dal from "./dal";

// Loaded after the mocks above: with explicit @jest/globals imports, jest.mock is
// not hoisted above static imports, so modules that use next/headers come in here.
let dal: typeof Dal;
beforeAll(async () => {
  dal = await import("./dal");
});

/** Signs in like the login action: a registered session, unless `register` is false. */
async function signIn(rawUserId: string, options: { now?: Date; register?: boolean } = {}) {
  const cookie = await sessionFor(rawUserId, options);
  cookieJar.set(SESSION_COOKIE, cookie.slice(SESSION_COOKIE.length + 1));
}

/** `redirect()` throws a special error; this reads where it was going. */
async function redirectOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (error) {
    const digest = (error as { digest?: string }).digest ?? "";
    return digest.split(";")[2];
  }
}

beforeEach(() => {
  cookieJar.clear();
  resetDb();
});

describe("data access layer", () => {
  it("verifySession returns the user of a valid session", async () => {
    await signIn("usr_demo");
    expect(await dal.verifySession()).toEqual({ userId: "usr_demo" });
  });

  it.each([
    ["no cookie", null],
    ["a tampered cookie", "usr_demo.9999999999999.forged"],
  ])("verifySession redirects to /login with %s", async (_, value) => {
    if (value) cookieJar.set(SESSION_COOKIE, value);
    expect(await redirectOf(dal.verifySession())).toBe("/login");
  });

  it("getCurrentUser returns only what the shell needs", async () => {
    await signIn("usr_demo");
    expect(await dal.getCurrentUser()).toEqual({
      name: "Ana López",
      identifier: { kind: "email", value: "ana.lopez@wallet.test" },
    });
  });

  it("getCurrentUser sends a session whose account is gone to the session-ended page", async () => {
    await signIn("usr_gone");
    expect(await redirectOf(dal.getCurrentUser())).toBe(dal.SESSION_ENDED_URL);
  });

  it("ends a session after 15 idle minutes (G4)", async () => {
    await signIn("usr_demo", { now: new Date(Date.now() - SESSION_IDLE_MS) });
    expect(await redirectOf(dal.verifySession())).toBe(dal.SESSION_ENDED_URL);
  });

  it("rejects a revoked session even though its token is still valid (G5)", async () => {
    await signIn("usr_demo");
    const claims = await verifySessionToken(cookieJar.get(SESSION_COOKIE), sessionSecret());
    if (!claims) throw new Error("no claims");
    await getServices().auth.endSession(claims, new Date());
    expect(await redirectOf(dal.verifySession())).toBe(dal.SESSION_ENDED_URL);
  });

  it("accepts an authentic session this instance never saw (serverless), unless revoked", async () => {
    await signIn("usr_demo", { register: false });
    expect(await dal.verifySession()).toEqual({ userId: "usr_demo" });
  });

  it("revokes a session this instance never saw: signing out after a restart still ends it (G5)", async () => {
    await signIn("usr_demo", { register: false });
    const claims = await verifySessionToken(cookieJar.get(SESSION_COOKIE), sessionSecret());
    if (!claims) throw new Error("no claims");
    await getServices().auth.endSession(claims, new Date());
    expect(await redirectOf(dal.verifySession())).toBe(dal.SESSION_ENDED_URL);
  });
});
